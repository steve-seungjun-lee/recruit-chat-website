// 질문 목록
const questions = [
    { id: 'name', question: '성함을 알려주세요.', field: 'name' },
    { id: 'email', question: '이메일 주소를 입력해주세요.', field: 'email' },
    { id: 'phone', question: '연락처를 입력해주세요. (예: 010-1234-5678)', field: 'phone' },
    { id: 'position', question: '지원하시는 직무를 알려주세요. (예: 개발자, 디자이너, 마케터)', field: 'position' },
    { id: 'experience', question: '관련 경력을 간단히 알려주세요. (예: 신입, 3년 경력)', field: 'experience' },
    { id: 'introduction', question: '간단한 자기소개를 부탁드립니다.', field: 'introduction' },
    { id: 'motivation', question: '마지막으로, 지원 동기를 알려주세요.', field: 'motivation' }
];

// 상태 관리
let currentQuestionIndex = 0;
let applicantData = {};

// DOM 요소
const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');

// 초기화
function init() {
    sendButton.addEventListener('click', handleSubmit);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    });
}

// 메시지 추가 함수
function addMessage(text, sender = 'bot') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}`;

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble';
    bubbleDiv.innerHTML = text;

    messageDiv.appendChild(bubbleDiv);
    chatContainer.appendChild(messageDiv);

    // 스크롤을 맨 아래로
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// 진행 상태 업데이트
function updateProgress() {
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    progressBar.style.width = `${progress}%`;
    progressText.textContent = `${currentQuestionIndex + 1}/${questions.length} 질문`;
}

// 사용자 입력 처리
function handleSubmit() {
    const answer = userInput.value.trim();

    if (!answer) {
        return;
    }

    // 사용자 답변 표시
    addMessage(answer, 'user');

    // 답변 저장
    if (currentQuestionIndex < questions.length) {
        const currentQuestion = questions[currentQuestionIndex];
        applicantData[currentQuestion.field] = answer;
    }

    // 입력창 비우기
    userInput.value = '';

    // 다음 질문으로
    currentQuestionIndex++;

    if (currentQuestionIndex < questions.length) {
        // 다음 질문 표시
        setTimeout(() => {
            addMessage(questions[currentQuestionIndex].question);
            updateProgress();
        }, 500);
    } else {
        // 모든 질문 완료
        setTimeout(() => {
            completeApplication();
        }, 500);
    }
}

// 지원서 작성 완료
async function completeApplication() {
    progressBar.style.width = '100%';
    progressText.textContent = '완료!';

    addMessage('감사합니다! 모든 질문에 답변해주셨습니다. 😊<br>지원서를 제출하고 있습니다...');

    // 입력창 비활성화
    userInput.disabled = true;
    sendButton.disabled = true;

    try {
        // 서버로 데이터 전송
        const response = await fetch('/api/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(applicantData)
        });

        const result = await response.json();

        if (response.ok) {
            setTimeout(() => {
                showCompletionMessage(result.id);
            }, 1000);
        } else {
            throw new Error(result.message || '제출 중 오류가 발생했습니다.');
        }
    } catch (error) {
        console.error('Error:', error);
        addMessage(`죄송합니다. 오류가 발생했습니다: ${error.message}<br>다시 시도해주세요.`);
        userInput.disabled = false;
        sendButton.disabled = false;
    }
}

// 완료 메시지 표시
function showCompletionMessage(applicationId) {
    const completionHTML = `
        <div class="completion-message">
            <h2>✅ 지원서가 성공적으로 제출되었습니다!</h2>
            <p>지원서 번호: <strong>#${applicationId}</strong></p>
            <p>빠른 시일 내에 연락드리겠습니다.</p>
            <div class="completion-buttons">
                <button class="download-btn" onclick="downloadPDF(${applicationId})">
                    📄 지원서 다운로드 (PDF)
                </button>
            </div>
        </div>
    `;

    addMessage(completionHTML);
}

// PDF 다운로드
async function downloadPDF(applicationId) {
    try {
        const response = await fetch(`/api/download/${applicationId}`);

        if (!response.ok) {
            throw new Error('PDF 다운로드 실패');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `지원서_${applicationId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        addMessage('PDF 파일이 다운로드되었습니다! 📥');
    } catch (error) {
        console.error('Error:', error);
        addMessage('PDF 다운로드 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
}

// 앱 시작
init();
updateProgress();
