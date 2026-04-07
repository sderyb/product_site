const nickname = localStorage.getItem("nickname");
const fullName = localStorage.getItem("fullName");
const level = localStorage.getItem("level");

if(!nickname || !level){
    alert("Сначала зарегистрируйтесь!");
    window.location.href = "index.html";
}

let current = 0;
let answers = {};
let userAnswers = {};
let test = [];

// Большая база вопросов
const questionsDB = {
    "1-4": [
        {
            q: "Что такое компьютер?",
            type: "choice",
            options: ["Игрушка", "Электронное устройство для обработки данных", "Телевизор"],
            correct: 1,
            explanation: "Компьютер - это электронное устройство, которое обрабатывает данные по заданной программе."
        },
        {
            q: "Для чего нужна клавиатура?",
            type: "choice",
            options: ["Для печати текста", "Для игр", "Для рисования"],
            correct: 0,
            explanation: "Клавиатура используется для ввода текста и команд."
        },
        {
            q: "Напишите функцию, которая складывает два числа",
            type: "code",
            task: "function sum(a, b) {\n  // ваш код здесь\n  return a + b;\n}",
            testCases: [
                { name: "2 + 3", test: "sum(2, 3)", expected: 5 },
                { name: "5 + 7", test: "sum(5, 7)", expected: 12 },
                { name: "0 + 0", test: "sum(0, 0)", expected: 0 }
            ],
            sampleCode: "function sum(a, b) {\n  return a + b;\n}",
            explanation: "Используйте оператор + для сложения двух чисел"
        }
    ],
    "5-8": [
        {
            q: "Сколько бит в байте?",
            type: "choice",
            options: ["4", "8", "16"],
            correct: 1,
            explanation: "1 байт = 8 бит"
        },
        {
            q: "Что такое алгоритм?",
            type: "choice",
            options: ["Последовательность действий", "Случайный набор", "Компьютерная игра"],
            correct: 0,
            explanation: "Алгоритм - это четкая последовательность шагов для решения задачи"
        },
        {
            q: "Напишите функцию, которая проверяет, четное ли число",
            type: "code",
            task: "function isEven(num) {\n  // верните true если число четное, иначе false\n  \n}",
            testCases: [
                { name: "4", test: "isEven(4)", expected: true },
                { name: "7", test: "isEven(7)", expected: false },
                { name: "0", test: "isEven(0)", expected: true }
            ],
            sampleCode: "function isEven(num) {\n  return num % 2 === 0;\n}",
            explanation: "Используйте оператор % (остаток от деления)"
        }
    ],
    "9-11": [
        {
            q: "Что такое ООП?",
            type: "choice",
            options: ["Объектно-ориентированное программирование", "Операционная система", "База данных"],
            correct: 0,
            explanation: "ООП - парадигма программирования, где программа состоит из объектов"
        },
        {
            q: "Напишите функцию для вычисления факториала числа",
            type: "code",
            task: "function factorial(n) {\n  // верните факториал числа n\n  // факториал 5 = 5*4*3*2*1 = 120\n}",
            testCases: [
                { name: "5!", test: "factorial(5)", expected: 120 },
                { name: "3!", test: "factorial(3)", expected: 6 },
                { name: "1!", test: "factorial(1)", expected: 1 }
            ],
            sampleCode: "function factorial(n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}",
            explanation: "Рекурсия - функция вызывает саму себя"
        }
    ],
    "college": [
        {
            q: "Что такое REST API?",
            type: "choice",
            options: ["Архитектурный стиль", "База данных", "Язык программирования"],
            correct: 0,
            explanation: "REST - набор правил для создания API"
        },
        {
            q: "Реализуйте бинарный поиск в отсортированном массиве",
            type: "code",
            task: "function binarySearch(arr, target) {\n  // верните индекс target в массиве arr, или -1 если не найдено\n}",
            testCases: [
                { name: "Поиск 3", test: "binarySearch([1,2,3,4,5], 3)", expected: 2 },
                { name: "Поиск 6", test: "binarySearch([1,2,3,4,5], 6)", expected: -1 },
                { name: "Поиск 1", test: "binarySearch([1,2,3,4,5], 1)", expected: 0 }
            ],
            sampleCode: "function binarySearch(arr, target) {\n  let left = 0, right = arr.length - 1;\n  while (left <= right) {\n    const mid = Math.floor((left + right) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n  return -1;\n}",
            explanation: "Бинарный поиск работает за O(log n)"
        }
    ]
};

function loadTest() {
    test = questionsDB[level] || questionsDB["5-8"];
    if(!test || test.length === 0){
        document.getElementById("quiz").innerHTML = "<div class='error'>Ошибка: уровень не найден</div>";
        return;
    }
    updateProgress();
    render();
}

function updateProgress() {
    const percent = (current / test.length) * 100;
    const progressBar = document.getElementById("progressBar");
    if(progressBar) {
        progressBar.style.width = `${percent}%`;
    }
}

function render() {
    if (current >= test.length) return submit();
    
    const q = test[current];
    updateProgress();
    
    document.getElementById("title").innerHTML = `
        <div class="user-info">
            <div>👤 ${nickname}</div>
            <div>📚 Уровень: ${level}</div>
            <div>⭐ Вопрос ${current+1}/${test.length}</div>
        </div>
    `;
    
    let html = `<div class="question-card"><h3>${q.q}</h3>`;
    
    if(q.type === "code") {
        html += `
            <div class="code-area">
                <div class="info-box">
                    <strong>📋 Задача:</strong><br>
                    ${q.task || "Напишите функцию согласно описанию"}
                </div>
                <textarea id="codeAnswer" rows="10" placeholder="Напишите код здесь..." class="code-editor"></textarea>
                <div class="button-group">
                    <button onclick="checkCode()" class="btn-small">▶️ Проверить код</button>
                    <button onclick="saveCodeAnswer()" class="btn-primary">💾 Сохранить и продолжить</button>
                </div>
                <div id="codeCheckResult" class="check-result"></div>
            </div>
        `;
    } else if(q.type === "write") {
        html += `
            <div class="write-area">
                <textarea id="textAnswer" rows="6" placeholder="Напишите ваш ответ здесь..."></textarea>
                <div class="button-group">
                    <button onclick="checkText()" class="btn-small">🔍 Проверить ответ</button>
                    <button onclick="saveTextAnswer()" class="btn-primary">💾 Сохранить и продолжить</button>
                </div>
                <div id="textCheckResult" class="check-result"></div>
            </div>
        `;
    } else {
        html += `<div class="options">`;
        q.options.forEach((o, i) => {
            html += `<div class="option" onclick="answer(${i})">${o}</div>`;
        });
        html += `</div>`;
    }
    
    html += `</div>`;
    document.getElementById("quiz").innerHTML = html;
}

// Исправленная функция проверки кода
function checkCode() {
    const code = document.getElementById("codeAnswer").value;
    const q = test[current];
    
    if (!code.trim()) {
        showCheckResult("Пожалуйста, напишите код", "error", "code");
        return;
    }
    
    showCheckResult("⏳ Проверка кода...", "info", "code");
    
    // Очищаем код от console.log и других операторов вывода
    let cleanCode = code;
    
    // Удаляем console.log строки
    cleanCode = cleanCode.replace(/console\.log\([^)]*\);?/g, '');
    cleanCode = cleanCode.replace(/print\([^)]*\);?/g, '');
    cleanCode = cleanCode.replace(/alert\([^)]*\);?/g, '');
    
    // Добавляем возврат значения если его нет
    if (!cleanCode.includes('return') && cleanCode.includes('function')) {
        const functionMatch = cleanCode.match(/function\s+(\w+)\s*\([^)]*\)\s*{([^}]*)}/);
        if (functionMatch && !functionMatch[2].includes('return')) {
            cleanCode = cleanCode.replace(/{([^}]*)}/, (match, body) => {
                const lastLine = body.trim().split('\n').pop();
                if (lastLine && !lastLine.includes('return')) {
                    return `{${body}\n  return ${lastLine};}`;
                }
                return match;
            });
        }
    }
    
    const results = { isCorrect: false, score: 0, errors: [], passedTests: [] };
    
    try {
        // Создаем функцию из кода
        const func = new Function(cleanCode + `; return { ${Object.keys(q.testCases[0].test.split('(')[0])[0] || 'test'} };`);
        const exports = func();
        
        let passedTests = 0;
        
        for (let testCase of q.testCases) {
            try {
                // Извлекаем имя функции из теста
                const functionName = testCase.test.split('(')[0];
                const testFunction = new Function(cleanCode + `; return ${functionName};`)();
                
                if (typeof testFunction === 'function') {
                    // Выполняем тест
                    const args = testCase.test.match(/\(([^)]*)\)/)[1].split(',').map(arg => {
                        const trimmed = arg.trim();
                        if (trimmed === 'true') return true;
                        if (trimmed === 'false') return false;
                        if (trimmed === 'null') return null;
                        if (!isNaN(trimmed) && trimmed !== '') return Number(trimmed);
                        if (trimmed.startsWith('"') || trimmed.startsWith("'")) return trimmed.slice(1, -1);
                        return trimmed;
                    });
                    
                    const result = testFunction(...args);
                    
                    // Сравниваем результаты
                    if (JSON.stringify(result) === JSON.stringify(testCase.expected)) {
                        passedTests++;
                        results.passedTests.push(`${testCase.name} ✅`);
                    } else {
                        results.errors.push(`${testCase.name}: ожидалось ${JSON.stringify(testCase.expected)}, получено ${JSON.stringify(result)}`);
                    }
                } else {
                    results.errors.push(`${testCase.name}: функция ${functionName} не найдена`);
                }
            } catch(e) {
                results.errors.push(`${testCase.name}: ${e.message}`);
            }
        }
        
        results.score = (passedTests / q.testCases.length) * 100;
        results.isCorrect = results.score >= 70;
        
        if (results.isCorrect) {
            let message = `✅ Код правильный! (${Math.round(results.score)}%)<br>`;
            message += `Пройдено тестов: ${passedTests}/${q.testCases.length}<br>`;
            if (results.passedTests.length > 0) {
                message += `<br>✅ ${results.passedTests.join('<br>✅ ')}`;
            }
            showCheckResult(message, "success", "code");
        } else {
            let message = `❌ Код не прошел проверку (${Math.round(results.score)}%)<br>`;
            message += `Ошибки:<br>${results.errors.join('<br>')}<br>`;
            message += `<br>💡 Подсказка: ${q.explanation}`;
            showCheckResult(message, "error", "code");
        }
    } catch(e) {
        showCheckResult(`❌ Синтаксическая ошибка: ${e.message}<br><br>💡 Проверьте синтаксис вашего кода`, "error", "code");
    }
}

function checkText() {
    const answer = document.getElementById("textAnswer").value;
    const q = test[current];
    
    if (!answer.trim()) {
        showCheckResult("Пожалуйста, напишите ответ", "error", "text");
        return;
    }
    
    const keywords = q.keywords || ["компьютер", "программа", "данные"];
    const answerLower = answer.toLowerCase();
    const matched = [];
    const missing = [];
    
    for (let keyword of keywords) {
        if (answerLower.includes(keyword.toLowerCase())) {
            matched.push(keyword);
        } else {
            missing.push(keyword);
        }
    }
    
    const score = (matched.length / keywords.length) * 100;
    const isCorrect = score >= 60;
    
    if (isCorrect) {
        showCheckResult(`✅ Ответ хороший! (${Math.round(score)}%)<br>Найдено ключевых слов: ${matched.join(", ")}`, "success", "text");
    } else {
        showCheckResult(`❌ Ответ требует доработки (${Math.round(score)}%)<br>Не хватает: ${missing.join(", ")}<br><br>💡 ${q.explanation}`, "error", "text");
    }
}

function saveCodeAnswer() {
    const answer = document.getElementById("codeAnswer").value;
    if(answer.trim()) {
        userAnswers[current] = answer;
        current++;
        render();
    } else {
        alert("Пожалуйста, напишите код перед сохранением!");
    }
}

function saveTextAnswer() {
    const answer = document.getElementById("textAnswer").value;
    if(answer.trim()) {
        userAnswers[current] = answer;
        current++;
        render();
    } else {
        alert("Пожалуйста, напишите ответ перед сохранением!");
    }
}

function showCheckResult(message, type, target) {
    const container = document.getElementById(`${target}CheckResult`);
    if (container) {
        container.innerHTML = `<div class="alert-${type}">${message}</div>`;
        container.style.display = "block";
        
        // Автоматически скрываем через 5 секунд
        setTimeout(() => {
            if (container.innerHTML === `<div class="alert-${type}">${message}</div>`) {
                container.style.display = "none";
            }
        }, 5000);
    }
}

function answer(i){
    answers[current] = i;
    current++;
    render();
}

function submit() {
    let score = 0;
    const detailedResults = [];
    
    for (let i = 0; i < test.length; i++) {
        const q = test[i];
        let isCorrect = false;
        let userAnswerText = "";
        
        if (q.type === "choice") {
            isCorrect = answers[i] === q.correct;
            userAnswerText = q.options[answers[i]] || "Нет ответа";
            if (isCorrect) score++;
        } else if (q.type === "code") {
            isCorrect = userAnswers[i] !== undefined;
            userAnswerText = "Код предоставлен";
            if (isCorrect) score++;
        } else if (q.type === "write") {
            isCorrect = userAnswers[i] !== undefined && userAnswers[i].length > 20;
            userAnswerText = userAnswers[i] || "Нет ответа";
            if (isCorrect) score++;
        }
        
        detailedResults.push({
            questionNumber: i + 1,
            question: q.q,
            type: q.type,
            userAnswer: userAnswerText,
            correctAnswer: q.sampleCode || q.sampleAnswer || (q.options ? q.options[q.correct] : "См. объяснение"),
            isCorrect: isCorrect,
            explanation: q.explanation
        });
    }
    
    const total = test.length;
    const percentage = Math.round((score / total) * 100);
    
    // Сохраняем результаты
    const results = JSON.parse(localStorage.getItem("allResults") || "[]");
    results.push({
        nickname, fullName, level, score, total, percentage,
        date: new Date().toLocaleString(),
        detailedResults
    });
    localStorage.setItem("allResults", JSON.stringify(results));
    
    localStorage.setItem("detailedResults", JSON.stringify(detailedResults));
    localStorage.setItem("finalScore", `${score}/${total}`);
    localStorage.setItem("finalPercentage", percentage);
    
    document.getElementById("quiz").innerHTML = "";
    document.getElementById("result").innerHTML = `
        <div class="result-card">
            <h2>🎉 Тест завершен!</h2>
            <div class="score">${score}/${total}</div>
            <div class="percentage">${percentage}%</div>
            <div class="feedback">${getFeedback(percentage)}</div>
            <button onclick="showDetailedResults()" class="btn-primary">📊 Посмотреть детальный разбор</button>
            <button onclick="window.location.href='results.html'" class="btn-primary">🏆 Таблица лидеров</button>
            <button onclick="location.reload()" class="btn-primary">🔄 Пройти новый тест</button>
        </div>
    `;
}

function showDetailedResults() {
    const detailedResults = JSON.parse(localStorage.getItem("detailedResults") || "[]");
    const score = localStorage.getItem("finalScore");
    const percentage = localStorage.getItem("finalPercentage");
    
    let html = `
        <div class="detailed-results">
            <h2>📝 Детальный разбор теста</h2>
            <div class="final-score">Итоговый результат: ${score} (${percentage}%)</div>
    `;
    
    detailedResults.forEach((result, i) => {
        html += `
            <div class="result-detail ${result.isCorrect ? 'correct' : 'incorrect'}">
                <div class="question-header">
                    <span class="question-number">Вопрос ${result.questionNumber}</span>
                    <span class="status">${result.isCorrect ? '✅ Правильно' : '❌ Неправильно'}</span>
                </div>
                <div class="question-text">${result.question}</div>
                <div class="answer-section">
                    <div class="user-answer">📝 Ваш ответ: ${result.userAnswer}</div>
                    <div class="correct-answer">✅ Правильный ответ: ${result.correctAnswer}</div>
                    <div class="explanation">📖 Объяснение: ${result.explanation}</div>
                </div>
            </div>
        `;
    });
    
    html += `<button onclick="location.reload()" class="btn-primary">🔄 Пройти тест заново</button></div>`;
    
    document.getElementById("quiz").innerHTML = "";
    document.getElementById("result").innerHTML = html;
}

function getFeedback(percent) {
    if(percent >= 90) return "🏆 Отлично! Вы настоящий эксперт!";
    if(percent >= 70) return "🎉 Хороший результат! Так держать!";
    if(percent >= 50) return "👍 Неплохо, но есть куда расти!";
    return "📚 Попробуйте еще раз, у вас получится!";
}

function loadResults() {
    const allResults = JSON.parse(localStorage.getItem("allResults") || "[]");
    const levelResults = allResults.filter(r => r.level === level);
    levelResults.sort((a,b) => b.percentage - a.percentage);
    
    if (levelResults.length === 0) {
        document.getElementById("leaderboard").innerHTML = `
            <div class="leaderboard">
                <h2>📊 Топ игроков вашего уровня</h2>
                <div class="info-box">Пока нет результатов. Будьте первым!</div>
            </div>
        `;
    } else {
        document.getElementById("leaderboard").innerHTML = `
            <div class="leaderboard">
                <h2>📊 Топ игроков вашего уровня</h2>
                ${levelResults.slice(0,5).map((r,i) => `
                    <div class="leaderboard-item">
                        <span class="rank">#${i+1}</span>
                        <span class="name">${r.nickname}</span>
                        <span class="score">${r.score}/${r.total}</span>
                        <span class="percent">${r.percentage}%</span>
                        <span class="date">${r.date}</span>
                    </div>
                `).join("")}
            </div>
        `;
    }
}

// Запуск
loadTest();
loadResults();