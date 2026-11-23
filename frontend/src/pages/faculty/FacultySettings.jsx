import FacultyLayout from '../../components/faculty/FacultyLayout';
import InstitutionalSettings from '../../components/settings/InstitutionalSettings';

export default function FacultySettings() {
  return (
    <FacultyLayout>
      <InstitutionalSettings role="faculty" />
    </FacultyLayout>
  );
}
