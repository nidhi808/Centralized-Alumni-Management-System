import DashboardLayout from '../../components/DashboardLayout';
import InstitutionalSettings from '../../components/settings/InstitutionalSettings';

export default function AlumniSettings() {
  return (
    <DashboardLayout role="alumni">
      <InstitutionalSettings role="alumni" />
    </DashboardLayout>
  );
}
