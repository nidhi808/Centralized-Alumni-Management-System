import DashboardLayout from '../../components/DashboardLayout';
import InstitutionalSettings from '../../components/settings/InstitutionalSettings';

export default function StudentSettings() {
  return (
    <DashboardLayout role="student">
      <InstitutionalSettings role="student" />
    </DashboardLayout>
  );
}
