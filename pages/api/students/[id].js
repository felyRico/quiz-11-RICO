import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'students.json');

const readStudents = () => {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const writeStudents = (students) => {
  fs.writeFileSync(filePath, JSON.stringify(students, null, 2));
};

export default async function handler(req, res) {
  const { id } = req.query;
  const students = readStudents();
  const studentIndex = students.findIndex(s => s.id === id);

  if (req.method === 'GET') {
    if (studentIndex === -1) {
      return res.status(404).json({ error: 'Student not found' });
    }
    return res.status(200).json(students[studentIndex]);
  }

  if (req.method === 'PUT') {
    if (studentIndex === -1) {
      return res.status(404).json({ error: 'Student not found' });
    }
    students[studentIndex] = { ...students[studentIndex], ...req.body };
    writeStudents(students);
    return res.status(200).json(students[studentIndex]);
  }

  if (req.method === 'DELETE') {
    if (studentIndex === -1) {
      return res.status(404).json({ error: 'Student not found' });
    }
    const deletedStudent = students.splice(studentIndex, 1)[0];
    writeStudents(students);
    return res.status(200).json(deletedStudent);
  }

  res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
