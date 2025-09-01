class ExamInterface {
    // Construtor da classe: inicializa valores e configura a interface
    constructor() {
        this.currentStudent = 1; // Aluno atual (inicia no 1º)
        this.totalStudents = 15; // Número total de alunos
        this.initializeElements(); // Busca os elementos no DOM
        this.bindEvents(); // Conecta os eventos (cliques etc.)
        this.updateInterface(); // Atualiza a interface inicial
        this.isFlipping = false; // Estado para controlar animação de troca de página
    }

    // Alterna a seção da IA entre expandida e recolhida
    toggleAISection() {
        const responseGrid = document.querySelector(".response-grid");
        
        if (responseGrid.classList.contains("collapsed")) {
            // Expandir a seção
            responseGrid.classList.remove("collapsed");
            responseGrid.classList.remove("flex-none", "w-0");
            responseGrid.classList.add("flex-1");

            // Expande cada seção de IA
            aiSections.forEach(section => {
                section.classList.remove("flex-none", "h-9", "min-h-9", "overflow-hidden");
                section.classList.add("flex-1");
            });

            // Mostra os conteúdos
            aiContents.forEach(content => {
                content.classList.remove("hidden");
            });
        } else {
            // Recolher a seção
            responseGrid.classList.add("collapsed");
            responseGrid.classList.remove("flex-1");
            responseGrid.classList.add("flex-none", "w-0");

            // Recolhe cada seção de IA
            aiSections.forEach(section => {
                section.classList.remove("flex-1");
                section.classList.add("flex-none", "h-9", "min-h-9", "overflow-hidden");
            });

            // Oculta os conteúdos
            aiContents.forEach(content => {
                content.classList.add("hidden");
            });
        }
    }

    // Pega os elementos HTML e guarda como atributos da classe
    initializeElements() {
        this.prevBtn = document.getElementById("prevBtn"); // Botão voltar
        this.nextBtn = document.getElementById("nextBtn"); // Botão próximo
        this.toggleBtn = document.getElementById("toggleAISectionBtn"); // Botão expandir/recolher IA
        this.currentStudentSpan = document.getElementById("currentStudent"); // Número do aluno atual
        this.studentIdSpan = document.getElementById("studentId"); // Matrícula do aluno
        this.commentsInput = document.getElementById("comments"); // Campo de comentários
        this.studentAnswer = document.getElementById("studentAnswer"); // Resposta do aluno
        this.suggestedGradeInput = document.getElementById("suggestedGrade"); // Nota sugerida
        this.customGradeInput = document.getElementById("customGrade"); // Nota digitada manualmente
        this.acceptBtn = document.getElementById("acceptBtn"); // Botão aceitar nota
        this.rejectBtn = document.getElementById("rejectBtn"); // Botão rejeitar nota
    }

    // Conecta os eventos dos botões e modais
    bindEvents() {
        // Botão voltar
        this.prevBtn.addEventListener("click", () => this.navigateStudent(-1));

        // Botão próximo
        this.nextBtn.addEventListener("click", () => this.navigateStudent(1));

        // Botão de expandir/recolher IA
        if (this.toggleBtn) {
            window.toggleAISection = () => this.toggleAISection();
        }

        // Botão aceitar nota
        if (this.acceptBtn) {
            this.acceptBtn.addEventListener("click", () => this.acceptSuggestedGrade());
        }

        // Botão rejeitar nota
        if (this.rejectBtn) {
            this.rejectBtn.addEventListener("click", () => this.rejectSuggestedGrade());
        }

        // Fechar modal clicando fora dele
        window.addEventListener("click", (event) => {
            const modals = document.querySelectorAll(".modal");
            modals.forEach((modal) => {
                if (event.target === modal) {
                    modal.classList.add("hidden");
                }
            });
        });
    }

    // Aceitar a nota sugerida
    acceptSuggestedGrade() {
        this.showGradeMessage("Nota salva com sucesso!");
    }

    // Rejeitar a nota sugerida e permitir digitar uma nova
    rejectSuggestedGrade() {
        // Troca para campo de nota manual
        this.suggestedGradeInput.classList.add("hidden");
        this.customGradeInput.classList.remove("hidden");
        this.customGradeInput.focus();

        // Ajusta textos exibidos
        const calculationSection = document.querySelector(".calculation-section .calculation-label");
        if (calculationSection) {
            calculationSection.textContent = "Digite a nota final";
        }
        const gradeLabel = document.querySelector(".grade-section .label");
        if (gradeLabel) {
            gradeLabel.textContent = "Nota final:";
        }

        // Ajusta botões
        this.acceptBtn.classList.add("hidden");
        this.rejectBtn.textContent = "✓";
        this.rejectBtn.title = "Confirmar nova nota";
        this.rejectBtn.classList.remove("from-red-500", "to-red-600");
        this.rejectBtn.classList.add("from-green-500", "to-green-600");

        // Salva a nova nota
        this.rejectBtn.onclick = () => {
            if (this.customGradeInput.value.trim()) {
                this.showGradeMessage("Nova nota salva com sucesso!");
            } else {
                alert("Por favor, digite uma nota válida");
            }
        };
    }

    // Exibe mensagem de confirmação de nota
    showGradeMessage(message) {
        let overlay = document.querySelector(".grade-overlay");
        
        // Se não existe overlay, cria um
        if (!overlay) {
            overlay = document.createElement("div");
            overlay.className = "grade-overlay fixed inset-0 bg-black/70 hidden justify-center items-center z-50";
            overlay.innerHTML = `<div class="grade-message bg-white px-8 py-8 rounded-xl shadow-2xl text-center text-lg font-semibold text-gray-700">${message}</div>`;
            document.body.appendChild(overlay);
        } else {
            const messageDiv = overlay.querySelector(".grade-message");
            messageDiv.textContent = message;
        }

        // Mostra a mensagem por 5 segundos
        overlay.classList.remove("hidden");
        overlay.classList.add("flex");
        setTimeout(() => {
            overlay.classList.add("hidden");
            overlay.classList.remove("flex");
        }, 5000);
    }

    // Navega entre alunos (com animação de virar página)
    navigateStudent(direction) {
        const newStudent = this.currentStudent + direction;

        // Só troca se estiver dentro dos limites
        if (newStudent >= 1 && newStudent <= this.totalStudents) {
            const workspace = document.querySelector('.student-workspace');
            const workspaceContainer = document.querySelector('.workspace');
            const currentButton = direction > 0 ? this.nextBtn : this.prevBtn;

            // Adiciona "loading" ao botão
            currentButton.classList.add('opacity-50', 'cursor-wait');
            
            // Bloqueia interações
            if (workspaceContainer) {
                workspaceContainer.classList.add('pointer-events-none');
            }
            workspace.classList.add('page-flip-out');

            // FASE 2: Troca conteúdo no meio da animação
            setTimeout(() => {
                this.currentStudent = newStudent;
                this.generateStudentContent();
                this.updateInterface();

                // Troca efeito de saída para entrada
                workspace.classList.remove('page-flip-out');
                workspace.classList.add('page-flip-in');

                // FASE 3: Finaliza animação
                setTimeout(() => {
                    workspace.classList.remove('page-flip-in');

                    // Remove loading e libera interação
                    currentButton.classList.remove('opacity-50', 'cursor-wait');
                    if (workspaceContainer) {
                        workspaceContainer.classList.remove('pointer-events-none');
                    }
                }, 800); 
            }, 1000); 
        }
    }

    // Atualiza os botões e informações da interface
    updateInterface() {
        const isLastStudent = this.currentStudent === this.totalStudents;
        this.currentStudentSpan.textContent = this.currentStudent; // Número do aluno atual
        this.studentIdSpan.textContent = this.generateStudentId(); // Matrícula gerada

        // Atualiza botão anterior
        if (this.currentStudent === 1) {
            this.prevBtn.disabled = true;
            this.prevBtn.classList.add('opacity-50', 'cursor-not-allowed');
        } else {
            this.prevBtn.disabled = false;
            this.prevBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        }
        
        // Atualiza botão próximo
        this.nextBtn.textContent = isLastStudent ? "Finalizar" : "❯";
        if (isLastStudent) {
            this.nextBtn.classList.add("bg-green-600", "font-bold", "shadow-lg", "scale-105", "w-20");
            this.nextBtn.classList.remove("w-9");
        } else {
            this.nextBtn.classList.remove("bg-green-600", "font-bold", "shadow-lg", "scale-105", "w-20");
            this.nextBtn.classList.add("w-9");
        }
    }

    // Gera matrícula aleatória
    generateStudentId() {
        const randomId = Math.floor(Math.random() * 90000) + 10000;
        return `Número da matrícula: 059984${randomId}`;
    }

    // Gera conteúdo fictício para respostas de alunos
    generateStudentContent() {
        const responses = [
            "Esta é a resposta do primeiro aluno sobre o tema proposto. Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
            "Resposta do segundo aluno com uma abordagem diferente. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
            "Terceira resposta demonstrando outro ponto de vista. Ut enim ad minim veniam, quis nostrud exercitation ullamco.",
        ];
        document.getElementById("studentAnswer").value = responses[this.currentStudent % responses.length];
    }
}

// Funções globais para abrir e fechar modais
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        let sourceId = null;
        let targetId = null;

        // Define de onde copiar o conteúdo
        if (modalId === "questionModal") {
            sourceId = "questionText";
            targetId = "questionModalBody";
        } else if (modalId === "answerModal") {
            sourceId = "answerKey";
            targetId = "answerModalBody";
        } else if (modalId === "aiResponseModal") {
            sourceId = "aiResponse";
            targetId = "aiResponseModalBody";
        } else if (modalId === "aiCorrectionModal") {
            sourceId = "aiCorrection";
            targetId = "aiCorrectionModalBody";
        }

        // Copia conteúdo para o modal
        if (sourceId && targetId) {
            const source = document.getElementById(sourceId);
            const target = document.getElementById(targetId);
            if (source && target) {
                target.innerHTML = source.innerHTML;
            }
        }

        // Exibe o modal
        modal.classList.remove("hidden");
        document.body.style.overflow = "hidden"; // Bloqueia scroll
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add("hidden");
        document.body.style.overflow = "auto"; // Restaura scroll
    }
}

// Inicializa a interface assim que a página carregar
document.addEventListener("DOMContentLoaded", () => {
    new ExamInterface();
});
