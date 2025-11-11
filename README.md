# 대화형 채용 지원 웹사이트

채팅처럼 질문하고 답변받는 방식으로 지원서를 작성하는 웹사이트입니다.

## 🌟 주요 기능

- 💬 **대화형 인터페이스**: 채팅하듯이 편하게 지원서 작성
- 💾 **자동 저장**: 모든 지원 정보가 데이터베이스에 자동 저장
- 📄 **PDF 출력**: 작성한 지원서를 PDF로 다운로드
- 📊 **관리자 기능**: 제출된 지원서 목록 조회

## 📋 질문 항목

1. 성함
2. 이메일
3. 연락처
4. 지원 직무
5. 경력
6. 자기소개
7. 지원 동기

## 🛠️ 기술 스택

- **프론트엔드**: HTML, CSS, JavaScript
- **백엔드**: Node.js, Express
- **데이터베이스**: SQLite (better-sqlite3)
- **PDF 생성**: PDFKit

## 🚀 로컬 실행 방법

### 1. 저장소 클론
```bash
git clone [your-repo-url]
cd recruit-chat-website
```

### 2. 패키지 설치
```bash
npm install
```

### 3. 서버 실행
```bash
npm start
```

### 4. 브라우저에서 접속
```
http://localhost:3000
```

## 📡 API 엔드포인트

### 지원서 제출
```
POST /api/submit
```

### 지원서 목록 조회
```
GET /api/applications
```

### 특정 지원서 조회
```
GET /api/applications/:id
```

### PDF 다운로드
```
GET /api/download/:id
```

### 지원서 삭제
```
DELETE /api/applications/:id
```

## 🌐 배포 방법

### Render.com에 배포하기 (추천)

1. **Render 계정 만들기**
   - https://render.com 접속
   - GitHub 계정으로 회원가입

2. **새 Web Service 만들기**
   - "New +" 버튼 클릭
   - "Web Service" 선택
   - GitHub 저장소 연결

3. **설정하기**
   - **Name**: recruit-chat-website
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free (무료)

4. **배포하기**
   - "Create Web Service" 클릭
   - 자동으로 배포가 시작됩니다

5. **완료!**
   - 배포가 완료되면 URL이 제공됩니다
   - 예: https://recruit-chat-website.onrender.com

### Railway에 배포하기

1. **Railway 계정 만들기**
   - https://railway.app 접속
   - GitHub 계정으로 회원가입

2. **프로젝트 생성**
   - "New Project" 클릭
   - "Deploy from GitHub repo" 선택
   - 저장소 선택

3. **자동 배포**
   - Railway가 자동으로 감지하고 배포합니다
   - 도메인이 자동으로 생성됩니다

## 📁 프로젝트 구조

```
recruit-chat-website/
├── public/
│   ├── index.html      # 메인 페이지
│   ├── style.css       # 스타일시트
│   └── app.js          # 클라이언트 JavaScript
├── server.js           # Express 서버
├── database.js         # 데이터베이스 관리
├── package.json        # 프로젝트 설정
├── .gitignore          # Git 무시 파일
└── README.md           # 프로젝트 문서
```

## 🔒 보안 참고사항

실제 운영 환경에서는 다음 사항을 추가로 고려하세요:

- 입력값 검증 강화
- HTTPS 사용
- 환경 변수로 민감한 정보 관리
- Rate Limiting 적용
- 데이터베이스 백업

## 📝 라이선스

MIT License

## 👨‍💻 개발자

이 프로젝트는 Claude Code와 함께 만들어졌습니다.
