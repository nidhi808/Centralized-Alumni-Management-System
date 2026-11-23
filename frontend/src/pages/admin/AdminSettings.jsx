import AdminLayout from '../../components/admin/AdminLayout';
import InstitutionalSettings from '../../components/settings/InstitutionalSettings';

export default function AdminSettings() {
  return (
    <AdminLayout>
      <InstitutionalSettings role="admin" />
    </AdminLayout>
  );
}
