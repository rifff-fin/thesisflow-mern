// Quick dependency verification script
console.log('🔍 Testing ThesisFlow Dependencies...\n');

const dependencies = [
  { name: 'express', purpose: 'Web server' },
  { name: 'mongoose', purpose: 'MongoDB ODM' },
  { name: 'jsonwebtoken', purpose: 'Authentication' },
  { name: 'bcryptjs', purpose: 'Password hashing' },
  { name: 'cloudinary', purpose: 'File storage' },
  { name: 'multer', purpose: 'File upload' },
  { name: 'pdfkit', purpose: 'PDF generation' },
  { name: 'qrcode', purpose: 'QR code creation' },
  { name: 'uuid', purpose: 'Unique ID generation' },
  { name: 'socket.io', purpose: 'Real-time chat' },
  { name: 'cors', purpose: 'CORS handling' },
  { name: 'dotenv', purpose: 'Environment variables' },
];

let allPassed = true;

dependencies.forEach(({ name, purpose }) => {
  try {
    require(name);
    console.log(`✅ ${name.padEnd(25)} - ${purpose}`);
  } catch (error) {
    console.log(`❌ ${name.padEnd(25)} - MISSING!`);
    allPassed = false;
  }
});

console.log('\n' + '='.repeat(60));

if (allPassed) {
  console.log('✅ All dependencies installed successfully!');
  console.log('🚀 Your backend is ready to start!');
  console.log('\nRun: npm run dev');
} else {
  console.log('❌ Some dependencies are missing!');
  console.log('Run: npm install --legacy-peer-deps');
}

console.log('='.repeat(60));