const express = require('express');
const cors = require('cors');
const path = require('path');
const PDFDocument = require('pdfkit');
const fs = require('fs');

const {
    saveApplication,
    getApplicationById,
    getAllApplications,
    deleteApplication
} = require('./database');

const app = express();
const PORT = 3000;

// 미들웨어
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 메인 페이지
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 지원서 제출 API
app.post('/api/submit', (req, res) => {
    try {
        const applicationData = req.body;

        // 데이터 검증
        const requiredFields = ['name', 'email', 'phone', 'position', 'experience', 'introduction', 'motivation'];
        const missingFields = requiredFields.filter(field => !applicationData[field]);

        if (missingFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `필수 항목이 누락되었습니다: ${missingFields.join(', ')}`
            });
        }

        // 데이터베이스에 저장
        const applicationId = saveApplication(applicationData);

        res.json({
            success: true,
            message: '지원서가 성공적으로 제출되었습니다.',
            id: applicationId
        });

        console.log(`✅ 새로운 지원서 저장됨 - ID: ${applicationId}, 이름: ${applicationData.name}`);
    } catch (error) {
        console.error('Error saving application:', error);
        res.status(500).json({
            success: false,
            message: '서버 오류가 발생했습니다.'
        });
    }
});

// 지원서 조회 API
app.get('/api/applications', (req, res) => {
    try {
        const applications = getAllApplications();
        res.json({
            success: true,
            count: applications.length,
            data: applications
        });
    } catch (error) {
        console.error('Error fetching applications:', error);
        res.status(500).json({
            success: false,
            message: '서버 오류가 발생했습니다.'
        });
    }
});

// 특정 지원서 조회 API
app.get('/api/applications/:id', (req, res) => {
    try {
        const application = getApplicationById(req.params.id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: '지원서를 찾을 수 없습니다.'
            });
        }

        res.json({
            success: true,
            data: application
        });
    } catch (error) {
        console.error('Error fetching application:', error);
        res.status(500).json({
            success: false,
            message: '서버 오류가 발생했습니다.'
        });
    }
});

// PDF 다운로드 API
app.get('/api/download/:id', (req, res) => {
    try {
        const application = getApplicationById(req.params.id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: '지원서를 찾을 수 없습니다.'
            });
        }

        // PDF 생성
        const doc = new PDFDocument({ margin: 50 });

        // 응답 헤더 설정
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=application_${application.id}.pdf`);

        // PDF를 응답으로 파이프
        doc.pipe(res);

        // 한글 폰트 설정 (기본 폰트 사용)
        doc.fontSize(20).text('채용 지원서', { align: 'center' });
        doc.moveDown();

        // 지원서 정보
        doc.fontSize(12).text(`지원서 번호: #${application.id}`, { align: 'right' });
        doc.text(`제출일: ${new Date(application.created_at).toLocaleString('ko-KR')}`, { align: 'right' });
        doc.moveDown(2);

        // 구분선
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        // 지원자 정보
        const fields = [
            { label: '성명', value: application.name },
            { label: '이메일', value: application.email },
            { label: '연락처', value: application.phone },
            { label: '지원 직무', value: application.position },
            { label: '경력', value: application.experience }
        ];

        fields.forEach(field => {
            doc.fontSize(11).font('Helvetica-Bold').text(`${field.label}:`, { continued: true });
            doc.font('Helvetica').text(`  ${field.value}`);
            doc.moveDown(0.5);
        });

        doc.moveDown();

        // 자기소개
        doc.fontSize(11).font('Helvetica-Bold').text('자기소개:');
        doc.moveDown(0.3);
        doc.font('Helvetica').fontSize(10).text(application.introduction, {
            align: 'left',
            lineGap: 3
        });
        doc.moveDown();

        // 지원 동기
        doc.fontSize(11).font('Helvetica-Bold').text('지원 동기:');
        doc.moveDown(0.3);
        doc.font('Helvetica').fontSize(10).text(application.motivation, {
            align: 'left',
            lineGap: 3
        });

        // 구분선
        doc.moveDown(2);
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        // 푸터
        doc.fontSize(9).fillColor('gray').text(
            '본 문서는 자동으로 생성되었습니다.',
            { align: 'center' }
        );

        // PDF 완료
        doc.end();

        console.log(`📄 PDF 생성 완료 - ID: ${application.id}`);
    } catch (error) {
        console.error('Error generating PDF:', error);
        res.status(500).json({
            success: false,
            message: 'PDF 생성 중 오류가 발생했습니다.'
        });
    }
});

// 지원서 삭제 API
app.delete('/api/applications/:id', (req, res) => {
    try {
        const result = deleteApplication(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: '지원서를 찾을 수 없습니다.'
            });
        }

        res.json({
            success: true,
            message: '지원서가 삭제되었습니다.'
        });

        console.log(`🗑️  지원서 삭제됨 - ID: ${req.params.id}`);
    } catch (error) {
        console.error('Error deleting application:', error);
        res.status(500).json({
            success: false,
            message: '서버 오류가 발생했습니다.'
        });
    }
});

// 서버 시작
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════╗
║   🚀 채용 사이트 서버 실행 중        ║
║                                       ║
║   주소: http://localhost:${PORT}       ║
║                                       ║
║   - 지원하기: http://localhost:${PORT}║
║   - 지원서 목록: /api/applications    ║
╚═══════════════════════════════════════╝
    `);
});
