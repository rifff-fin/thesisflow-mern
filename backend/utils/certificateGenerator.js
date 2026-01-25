const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const { cloudinary } = require('../config/cloudinary');
const fs = require('fs');
const path = require('path');

/**
 * Generate a unique certificate ID
 */
const generateCertificateId = () => {
  const prefix = 'THESIS';
  const year = new Date().getFullYear();
  const uniqueId = uuidv4().split('-')[0].toUpperCase();
  return `${prefix}-${year}-${uniqueId}`;
};

/**
 * Generate QR code for certificate verification
 */
const generateQRCode = async (verificationUrl) => {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });
    return qrCodeDataUrl;
  } catch (error) {
    throw new Error(`QR Code generation failed: ${error.message}`);
  }
};

/**
 * Upload file to Cloudinary
 */
const uploadToCloudinary = async (filePath, folder, resourceType = 'auto') => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: `thesisflow/${folder}`,
      resource_type: resourceType,
      format: resourceType === 'raw' ? 'pdf' : undefined,
      public_id: resourceType === 'raw' ? path.basename(filePath, '.pdf') : undefined,
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    throw new Error(`Cloudinary upload failed: ${error.message}`);
  }
};

/**
 * Generate PDF certificate
 */
const generateCertificatePDF = async (certificateData) => {
  const {
    certificateId,
    studentName,
    thesisTitle,
    supervisorName,
    grade,
    defenceDate,
    verificationUrl,
    semester,
    year,
    department,
  } = certificateData;

  return new Promise(async (resolve, reject) => {
    try {
      // Create PDF document
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      // Create temporary file path
      const tempDir = path.join(__dirname, '../temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      const tempFilePath = path.join(tempDir, `${certificateId}.pdf`);
      const writeStream = fs.createWriteStream(tempFilePath);

      doc.pipe(writeStream);

      // Certificate border
      doc
        .rect(30, 30, doc.page.width - 60, doc.page.height - 60)
        .lineWidth(3)
        .stroke('#1a5490');

      doc
        .rect(40, 40, doc.page.width - 80, doc.page.height - 80)
        .lineWidth(1)
        .stroke('#1a5490');

      // University logo/header (you can add actual logo later)
      doc
        .fontSize(28)
        .font('Helvetica-Bold')
        .fillColor('#1a5490')
        .text('BRAC UNIVERSITY', 0, 80, { align: 'center' });

      doc
        .fontSize(14)
        .font('Helvetica')
        .fillColor('#333333')
        .text('Department of Computer Science and Engineering', 0, 115, {
          align: 'center',
        });

      // Certificate title
      doc
        .moveDown(2)
        .fontSize(32)
        .font('Helvetica-Bold')
        .fillColor('#1a5490')
        .text('CERTIFICATE OF COMPLETION', 0, 160, { align: 'center' });

      doc
        .moveDown(0.5)
        .fontSize(12)
        .font('Helvetica')
        .fillColor('#666666')
        .text('This is to certify that', 0, 210, { align: 'center' });

      // Student name
      doc
        .moveDown(1)
        .fontSize(24)
        .font('Helvetica-Bold')
        .fillColor('#000000')
        .text(studentName, 0, 240, { align: 'center' });

      // Thesis details
      doc
        .moveDown(0.8)
        .fontSize(12)
        .font('Helvetica')
        .fillColor('#666666')
        .text('has successfully completed the thesis titled', 0, 280, {
          align: 'center',
        });

      doc
        .moveDown(0.8)
        .fontSize(16)
        .font('Helvetica-BoldOblique')
        .fillColor('#1a5490')
        .text(`"${thesisTitle}"`, 60, 310, {
          align: 'center',
          width: doc.page.width - 120,
        });

      // Supervisor and grade
      const detailsY = 360;
      doc
        .fontSize(11)
        .font('Helvetica')
        .fillColor('#333333')
        .text('Supervisor:', 100, detailsY);
      doc.font('Helvetica-Bold').text(supervisorName, 180, detailsY);

      doc
        .font('Helvetica')
        .text('Grade:', doc.page.width - 250, detailsY);
      doc.font('Helvetica-Bold').text(grade, doc.page.width - 200, detailsY);

      doc
        .font('Helvetica')
        .text('Defence Date:', 100, detailsY + 20);
      doc
        .font('Helvetica-Bold')
        .text(
          new Date(defenceDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          180,
          detailsY + 20
        );

      doc
        .font('Helvetica')
        .text('Semester:', doc.page.width - 250, detailsY + 20);
      doc
        .font('Helvetica-Bold')
        .text(`${semester} ${year}`, doc.page.width - 200, detailsY + 20);

      // QR Code
      const qrCodeDataUrl = await generateQRCode(verificationUrl);
      const qrCodeBuffer = Buffer.from(
        qrCodeDataUrl.replace(/^data:image\/png;base64,/, ''),
        'base64'
      );

      doc.image(qrCodeBuffer, doc.page.width - 150, doc.page.height - 200, {
        width: 100,
        height: 100,
      });

      // QR code label
      doc
        .fontSize(8)
        .font('Helvetica')
        .fillColor('#666666')
        .text(
          'Scan to verify',
          doc.page.width - 150,
          doc.page.height - 90,
          {
            width: 100,
            align: 'center',
          }
        );

      // Certificate ID
      doc
        .fontSize(10)
        .font('Helvetica')
        .fillColor('#999999')
        .text(`Certificate ID: ${certificateId}`, 60, doc.page.height - 80);

      // Signature lines
      const sigY = doc.page.height - 140;
      doc
        .moveTo(100, sigY)
        .lineTo(250, sigY)
        .stroke('#333333');
      doc
        .fontSize(10)
        .font('Helvetica')
        .fillColor('#333333')
        .text('Coordinator Signature', 100, sigY + 5, {
          width: 150,
          align: 'center',
        });

      doc
        .moveTo(doc.page.width - 350, sigY)
        .lineTo(doc.page.width - 200, sigY)
        .stroke('#333333');
      doc
        .text('Department Head', doc.page.width - 350, sigY + 5, {
          width: 150,
          align: 'center',
        });

      // Footer
      doc
        .fontSize(8)
        .fillColor('#999999')
        .text(
          `Issued on: ${new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}`,
          0,
          doc.page.height - 40,
          { align: 'center' }
        );

      // Finalize PDF
      doc.end();

      writeStream.on('finish', () => {
        resolve(tempFilePath);
      });

      writeStream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Main function to generate and upload certificate
 */
const generateCertificate = async (certificateData) => {
  try {
    // Generate certificate ID
    const certificateId = generateCertificateId();

    // Generate verification URL
    const verificationUrl = `${process.env.FRONTEND_URL}/verify/${certificateId}`;

    // Generate PDF
    const pdfPath = await generateCertificatePDF({
      ...certificateData,
      certificateId,
      verificationUrl,
    });

    // Upload PDF to Cloudinary as raw file
    const pdfUpload = await uploadToCloudinary(pdfPath, 'certificates', 'raw');

    // Generate QR code
    const qrCodeDataUrl = await generateQRCode(verificationUrl);
    const qrCodeBuffer = Buffer.from(
      qrCodeDataUrl.replace(/^data:image\/png;base64,/, ''),
      'base64'
    );

    // Save QR code temporarily
    const qrTempPath = path.join(__dirname, '../temp', `${certificateId}-qr.png`);
    fs.writeFileSync(qrTempPath, qrCodeBuffer);

    // Upload QR code to Cloudinary as image
    const qrUpload = await uploadToCloudinary(qrTempPath, 'certificates/qr', 'image');

    // Clean up temporary files
    fs.unlinkSync(pdfPath);
    fs.unlinkSync(qrTempPath);

    return {
      certificateId,
      certificateUrl: pdfUpload.url,
      certificatePublicId: pdfUpload.publicId,
      qrCodeUrl: qrUpload.url,
      qrCodePublicId: qrUpload.publicId,
      verificationUrl,
    };
  } catch (error) {
    throw new Error(`Certificate generation failed: ${error.message}`);
  }
};

module.exports = {
  generateCertificate,
  generateCertificateId,
  generateQRCode,
};