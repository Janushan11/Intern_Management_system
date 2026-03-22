const mongoose = require('mongoose');
const Internship = require('./models/Internship');
require('dotenv').config();

const internships = [
  {
    title: 'Frontend Developer Intern',
    companyName: 'Tech Corp Inc.',
    description: 'Join our team to work on cutting-edge web applications using React and TypeScript.',
    skills: ['React', 'TypeScript', 'CSS', 'Git'],
    duration: '3 months',
    deadline: new Date('2026-04-30'),
    location: 'San Francisco, CA',
    type: 'hybrid',
    status: 'open',
  },
  {
    title: 'Backend Developer Intern',
    companyName: 'Cloud Systems',
    description: 'Work with our backend team to build scalable APIs and microservices.',
    skills: ['Node.js', 'Express', 'MongoDB'],
    duration: '6 months',
    deadline: new Date('2026-05-15'),
    location: 'Remote',
    type: 'remote',
    status: 'open',
  },
  {
    title: 'UI/UX Design Intern',
    companyName: 'Creative Minds',
    description: 'Help us create beautiful and intuitive user experiences.',
    skills: ['Figma', 'Adobe XD', 'Prototyping'],
    duration: '4 months',
    deadline: new Date('2026-04-20'),
    location: 'New York, NY',
    type: 'onsite',
    status: 'open',
  }
];

const seedInternships = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    await Internship.deleteMany({});
    console.log('Cleared existing internships');
    
    await Internship.insertMany(internships);
    console.log('Internships seeded successfully');
    
    process.exit();
  } catch (error) {
    console.error('Error seeding internships:', error);
    process.exit(1);
  }
};

seedInternships();
