import { db } from '../firebase';
import {
  collection, addDoc, getDocs, getDoc, doc, updateDoc,
  query, where, orderBy, onSnapshot, serverTimestamp,
  deleteDoc, limit, getCountFromServer
} from 'firebase/firestore';
import { safeToDate, safeToMillis } from './firestore';

// ─── ADMIN STATS ─────────────────────────────────────────
export function subscribeToTotalAlumni(callback) {
  const q = query(collection(db, 'users'), where('role', '==', 'alumni'));
  return onSnapshot(q, (snap) => callback(snap.size));
}

export function subscribeToTotalStudents(callback) {
  const q = query(collection(db, 'users'), where('role', '==', 'student'));
  return onSnapshot(q, (snap) => callback(snap.size));
}

export function subscribeToTotalFaculty(callback) {
  const q = query(collection(db, 'users'), where('role', '==', 'faculty'));
  return onSnapshot(q, (snap) => callback(snap.size));
}

export function subscribeToPendingJobs(callback) {
  const q = query(collection(db, 'jobs'), where('status', '==', 'pending_admin_approval'));
  return onSnapshot(q, (snap) => callback(snap.size));
}

export function subscribeToEventsThisMonth(callback) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const q = query(collection(db, 'events'), where('createdAt', '>=', startOfMonth));
  return onSnapshot(q, (snap) => callback(snap.size), () => callback(0));
}

// ─── USER MANAGEMENT ──────────────────────────────────────
export function subscribeToUsersByRole(role, callback) {
  const q = query(collection(db, 'users'), where('role', '==', role));
  return onSnapshot(q, (snap) => {
    const users = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    users.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
    });
    callback(users);
  });
}

export async function updateUserStatus(userId, status) {
  const updatePayload = {
    status,
    verified: status === 'approved' || status === 'active',
    updatedAt: serverTimestamp()
  };
  if (status === 'approved' || status === 'active') {
    updatePayload.approvedAt = serverTimestamp();
  }
  await updateDoc(doc(db, 'users', userId), updatePayload);
}

export async function deleteUser(userId) {
  await deleteDoc(doc(db, 'users', userId));
}

// ─── JOB APPROVALS ────────────────────────────────────────
export function subscribeToPendingJobsList(callback) {
  const q = query(collection(db, 'jobs'), where('status', '==', 'pending_admin_approval'));
  return onSnapshot(q, (snap) => {
    const jobs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    jobs.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
    });
    callback(jobs);
  });
}

export function subscribeToAllJobs(callback) {
  const q = query(collection(db, 'jobs'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const jobs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(jobs);
  }, (err) => {
    console.warn("Using fallback sorting for jobs", err);
    const q2 = query(collection(db, 'jobs'));
    onSnapshot(q2, (snap) => {
      const jobs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      jobs.sort((a, b) => ((b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)));
      callback(jobs);
    });
  });
}

export async function approveJob(jobId, notifyUserId) {
  await updateDoc(doc(db, 'jobs', jobId), { status: 'approved', approvedAt: serverTimestamp() });
  // Send notification to the job poster
  if (notifyUserId) {
    await addDoc(collection(db, 'notifications'), {
      userId: notifyUserId,
      type: 'job_approved',
      message: 'Your job posting has been approved by the admin!',
      read: false,
      createdAt: serverTimestamp(),
    });
  }
}

export async function rejectJob(jobId, notifyUserId, reason = '') {
  await updateDoc(doc(db, 'jobs', jobId), { status: 'rejected', rejectedAt: serverTimestamp(), rejectReason: reason });
  if (notifyUserId) {
    await addDoc(collection(db, 'notifications'), {
      userId: notifyUserId,
      type: 'job_rejected',
      message: `Your job posting was not approved. ${reason ? 'Reason: ' + reason : ''}`,
      read: false,
      createdAt: serverTimestamp(),
    });
  }
}

export async function deleteJob(jobId) {
  await deleteDoc(doc(db, 'jobs', jobId));
}

// ─── EVENTS ────────────────────────────────────────────────
export function subscribeToAllEvents(callback) {
  const q = query(collection(db, 'events'), orderBy('createdAt', 'desc'));
  
  return onSnapshot(q, (snapshot) => {
    const eventsList = [];
    snapshot.forEach((doc) => {
      eventsList.push({ id: doc.id, ...doc.data() });
    });
    callback(eventsList);
  }, () => {
    // Fallback without ordering
    const q2 = query(collection(db, 'events'));
    onSnapshot(q2, (snap2) => {
      const events2 = [];
      snap2.forEach(d => events2.push({id: d.id, ...d.data()}));
      callback(events2);
    });
  });
}

export async function deleteEvent(eventId) {
    await deleteDoc(doc(db, 'events', eventId));
}

// ─── DEPARTMENT & REAL-TIME ANALYTICS AGGREGATIONS ─────────
export function normalizeDeptCode(rawDept) {
  const val = (rawDept || '').toLowerCase().trim();
  if (!val) return 'Other';
  if (val.includes('comp') || val === 'cs' || val === 'cse') return 'CS';
  if (val.includes('info') || val === 'it') return 'IT';
  if (val.includes('elect') || val.includes('extc') || val === 'ee' || val === 'ece') return 'EXTC';
  if (val.includes('mech') || val === 'me') return 'ME';
  if (val.includes('civil') || val === 'ce') return 'CE';
  return 'Other';
}

function buildAnalyticsFromSnapshots(usersList, jobsList, eventsList, connsList = []) {
  const deptMap = {
    CS: { dept: 'CS', alumni: 0, students: 0, faculty: 0, placements: 0 },
    IT: { dept: 'IT', alumni: 0, students: 0, faculty: 0, placements: 0 },
    EXTC: { dept: 'EXTC', alumni: 0, students: 0, faculty: 0, placements: 0 },
    ME: { dept: 'ME', alumni: 0, students: 0, faculty: 0, placements: 0 },
  };

  let alumniCount = 0;
  let studentCount = 0;
  let facultyCount = 0;
  let mentorCount = 0;

  const jobPosterSet = new Set();
  const eventAuthorSet = new Set();
  const userScoreMap = {};
  const batchMap = {};

  // Pre-build last 6 calendar months buckets
  const now = new Date();
  const monthBuckets = [];
  const monthKeyIndex = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    monthKeyIndex[key] = monthBuckets.length;
    monthBuckets.push({ month: label, registrations: 0, placements: 0, events: 0 });
  }

  usersList.forEach((u) => {
    const role = (u.role || '').toLowerCase();
    const deptCode = normalizeDeptCode(u.department || u.dept);
    if (!deptMap[deptCode]) {
      deptMap[deptCode] = { dept: deptCode, alumni: 0, students: 0, faculty: 0, placements: 0 };
    }

    if (role === 'alumni') {
      alumniCount += 1;
      deptMap[deptCode].alumni += 1;
    } else if (role === 'student') {
      studentCount += 1;
      deptMap[deptCode].students += 1;
    } else if (role === 'faculty') {
      facultyCount += 1;
      deptMap[deptCode].faculty += 1;
    }

    if ((role === 'alumni' || role === 'faculty') && (u.availableForMentoring || u.allowStudentChat)) {
      mentorCount += 1;
    }

    if (role === 'alumni' || role === 'faculty') {
      userScoreMap[u.id] = {
        id: u.id,
        name: u.name || u.displayName || u.email?.split('@')[0] || 'Member',
        role: role === 'faculty' ? 'Faculty' : 'Alumni',
        dept: deptCode,
        score: (u.status === 'approved' || u.verified ? 10 : 0) + (u.availableForMentoring ? 15 : 0),
      };
    }

    const batchYear = (u.batch || '').toString().trim();
    if (batchYear && /^\d{4}$/.test(batchYear)) {
      if (!batchMap[batchYear]) batchMap[batchYear] = { year: batchYear, alumni: 0, students: 0, total: 0 };
      if (role === 'alumni') batchMap[batchYear].alumni += 1;
      if (role === 'student') batchMap[batchYear].students += 1;
      batchMap[batchYear].total += 1;
    }

    const created = safeToDate(u.createdAt);
    if (created) {
      const mKey = `${created.getFullYear()}-${created.getMonth()}`;
      if (mKey in monthKeyIndex) {
        monthBuckets[monthKeyIndex[mKey]].registrations += 1;
      }
    }
  });

  let approvedJobsCount = 0;
  let pendingJobsCount = 0;
  jobsList.forEach((j) => {
    const posterId = j.authorId || j.postedBy;
    if (j.status === 'approved') {
      approvedJobsCount += 1;
      const deptCode = normalizeDeptCode(j.dept);
      if (!deptMap[deptCode]) {
        deptMap[deptCode] = { dept: deptCode, alumni: 0, students: 0, faculty: 0, placements: 0 };
      }
      deptMap[deptCode].placements += 1;

      const created = safeToDate(j.createdAt);
      if (created) {
        const mKey = `${created.getFullYear()}-${created.getMonth()}`;
        if (mKey in monthKeyIndex) {
          monthBuckets[monthKeyIndex[mKey]].placements += 1;
        }
      }
    } else if (j.status === 'pending_admin_approval') {
      pendingJobsCount += 1;
    }

    if (posterId) {
      jobPosterSet.add(posterId);
      if (userScoreMap[posterId]) userScoreMap[posterId].score += 25;
    }
  });

  eventsList.forEach((ev) => {
    if (ev.authorId) {
      eventAuthorSet.add(ev.authorId);
      if (userScoreMap[ev.authorId]) userScoreMap[ev.authorId].score += 20;
    }
    const created = safeToDate(ev.createdAt);
    if (created) {
      const mKey = `${created.getFullYear()}-${created.getMonth()}`;
      if (mKey in monthKeyIndex) {
        monthBuckets[monthKeyIndex[mKey]].events += 1;
      }
    }
  });

  connsList.forEach((c) => {
    if (c.status === 'accepted') {
      if (c.toId && userScoreMap[c.toId]) userScoreMap[c.toId].score += 15;
      if (c.fromId && userScoreMap[c.fromId]) userScoreMap[c.fromId].score += 10;
    }
  });

  const deptData = Object.values(deptMap).filter(
    (d) =>
      ['CS', 'IT', 'EXTC', 'ME'].includes(d.dept) ||
      d.alumni > 0 ||
      d.students > 0 ||
      d.faculty > 0 ||
      d.placements > 0
  );

  const roleDistribution = [
    { name: 'Alumni', value: alumniCount },
    { name: 'Students', value: studentCount },
    { name: 'Faculty', value: facultyCount },
  ];

  const batchTrends = Object.values(batchMap).sort((a, b) => a.year.localeCompare(b.year));

  const standardMembers = Math.max(0, alumniCount + facultyCount - mentorCount);
  const engagementBreakdown = [
    { name: 'Active Mentors', value: mentorCount },
    { name: 'Job Posters', value: jobPosterSet.size },
    { name: 'Event Organizers', value: eventAuthorSet.size },
    { name: 'Community Members', value: standardMembers },
  ];

  const leaderboard = Object.values(userScoreMap)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return {
    totals: {
      alumni: alumniCount,
      students: studentCount,
      faculty: facultyCount,
      approvedJobs: approvedJobsCount,
      pendingJobs: pendingJobsCount,
      events: eventsList.length,
    },
    deptData,
    roleDistribution,
    monthlyTrends: monthBuckets,
    batchTrends,
    engagementBreakdown,
    leaderboard,
  };
}

export async function getDepartmentStats() {
  try {
    const [usersSnap, jobsSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'jobs')),
    ]);
    const users = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const jobs = jobsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return buildAnalyticsFromSnapshots(users, jobs, []).deptData;
  } catch (err) {
    console.warn('Department stats query skipped:', err.message);
    return [];
  }
}

export function subscribeToLiveAnalytics(
  callback,
  { includeEvents = true, includeConnections = false } = {}
) {
  let users = [];
  let jobs = [];
  let events = [];
  let conns = [];

  const ready = {
    users: false,
    jobs: false,
    events: !includeEvents,
    connections: !includeConnections,
  };

  const errors = {
    users: null,
    jobs: null,
    events: null,
    connections: null,
  };

  const emit = () => {
    const summary = buildAnalyticsFromSnapshots(users, jobs, events, conns);
    callback({
      ...summary,
      ready: { ...ready },
      errors: { ...errors },
    });
  };

  const unsubs = [];
  unsubs.push(
    onSnapshot(
      collection(db, 'users'),
      (snap) => {
        users = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        ready.users = true;
        errors.users = null;
        emit();
      },
      (err) => {
        console.error('[Analytics] users listener failed:', err.message);
        errors.users = err.message || 'Failed to read users metrics.';
        emit();
      }
    )
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'jobs'),
      (snap) => {
        jobs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        ready.jobs = true;
        errors.jobs = null;
        emit();
      },
      (err) => {
        console.error('[Analytics] jobs listener failed:', err.message);
        errors.jobs = err.message || 'Failed to read jobs metrics.';
        emit();
      }
    )
  );

  if (includeEvents) {
    unsubs.push(
      onSnapshot(
        collection(db, 'events'),
        (snap) => {
          events = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          ready.events = true;
          errors.events = null;
          emit();
        },
        (err) => {
          console.error('[Analytics] events listener failed:', err.message);
          errors.events = err.message || 'Failed to read events metrics.';
          emit();
        }
      )
    );
  }

  if (includeConnections) {
    unsubs.push(
      onSnapshot(
        collection(db, 'connections'),
        (snap) => {
          conns = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          ready.connections = true;
          errors.connections = null;
          emit();
        },
        (err) => {
          console.error('[Analytics] connections listener failed:', err.message);
          errors.connections = err.message || 'Failed to read connections metrics.';
          emit();
        }
      )
    );
  }

  return () => unsubs.forEach((fn) => fn());
}

// ─── NOTIFICATIONS (Admin) ─────────────────────────────────
export function subscribeToAdminNotifications(callback) {
  const q = query(
    collection(db, 'notifications'),
    where('type', 'in', ['job_pending', 'new_user', 'support_request']),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  return onSnapshot(q, (snap) => {
    const notifs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(notifs);
  }, () => callback([]));
}

export function subscribeToPendingApprovals(callback) {
  const q = query(collection(db, 'jobs'), where('status', '==', 'pending_admin_approval'));
  return onSnapshot(q, (snap) => callback(snap.size), () => callback(0));
}

// ─── INBOX / MESSAGES ─────────────────────────────────────
export function subscribeToAdminMessages(callback) {
  const q = query(
    collection(db, 'admin_messages'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    const msgs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(msgs);
  }, () => callback([]));
}

export async function sendAdminReply(originalMsgId, replyText, toUserId) {
  await addDoc(collection(db, 'admin_messages'), {
    type: 'admin_reply',
    replyTo: originalMsgId,
    toUserId,
    text: replyText,
    fromAdmin: true,
    createdAt: serverTimestamp(),
    read: false,
  });
}

export async function sendMessageToAdmin(text, senderId, senderName, senderEmail, role) {
  return addDoc(collection(db, 'admin_messages'), {
    type: role === 'alumni' ? 'alumni_support' : 'faculty_support',
    text,
    senderId,
    senderName: senderName || 'Unknown User',
    senderEmail: senderEmail || 'Unknown Email',
    fromAdmin: false,
    createdAt: serverTimestamp(),
    read: false,
  });
}

// ─── GLOBAL ANNOUNCEMENTS ──────────────────────────────────
export async function createGlobalAnnouncement(data) {
  return addDoc(collection(db, 'announcements'), {
    ...data,
    targetAudience: 'all',
    createdAt: serverTimestamp(),
  });
}

export function subscribeToGlobalAnnouncements(callback) {
  const q = query(collection(db, 'announcements'));
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => ((b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)));
    callback(items);
  }, (err) => {
    console.warn("Announcements error:", err);
    callback([]);
  });
}

export async function deleteAnnouncement(id) {
  await deleteDoc(doc(db, 'announcements', id));
}

// ─── SUCCESS FEED ──────────────────────────────────────────
export function subscribeToSuccessFeed(callback) {
  const q = query(collection(db, 'success_feed'), orderBy('createdAt', 'desc'));
  
  const processSnap = (snap) => {
    const items = snap.docs.map(d => {
      const data = d.data();
      const sDate = safeToDate(data.createdAt);
      return {
        id: d.id, ...data,
        timestamp: sDate
          ? sDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : 'Just now',
      };
    });
    return items;
  };

  return onSnapshot(q, (snap) => {
    callback(processSnap(snap));
  }, (err) => {
    console.warn("Fallback success feed fetch without ordering:", err);
    const fallbackQ = query(collection(db, 'success_feed'));
    onSnapshot(fallbackQ, (fSnap) => {
      const items = processSnap(fSnap);
      items.sort((a, b) => (safeToMillis(b.createdAt) - safeToMillis(a.createdAt)));
      callback(items);
    });
  });
}

export async function addSuccessFeedItem(data) {
  return addDoc(collection(db, 'success_feed'), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

export async function deleteSuccessFeedItem(id) {
  await deleteDoc(doc(db, 'success_feed', id));
}
// ─── HELPDESK / FEEDBACK ──────────────────────────────────
export function subscribeToFeedbacks(callback) {
  const q = query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(items);
  }, () => callback([]));
}

export function subscribeToBugReports(callback) {
  const q = query(collection(db, 'bug_reports'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(items);
  }, () => callback([]));
}

// ─── SITE SETTINGS ─────────────────────────────────────────
export async function getSiteSettings() {
  const snap = await getDoc(doc(db, 'site_config', 'main'));
  return snap.exists() ? snap.data() : { maintenanceMode: false, bannerText: '', bannerColor: '#086490' };
}

export async function updateSiteSettings(data) {
  const ref = doc(db, 'site_config', 'main');
  try {
    await updateDoc(ref, data);
  } catch (e) {
    await addDoc(collection(db, 'site_config'), data);
  }
}
