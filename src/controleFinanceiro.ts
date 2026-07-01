import { CalculadoraImposto } from "./calcularImposto.js";
import { Despesa } from "./despesa.js";
import { MetodoPotes } from "./metodoPote.js";

export class ControleFinanceiro {
    private renda: number;
    private despesas: Despesa[];
    private metodoPotes: MetodoPotes;

    constructor() {
        this.renda = 0;
        this.despesas = [];
        this.metodoPotes = new MetodoPotes();
    }

    salvarRenda(): void {
        const inputRenda = document.getElementById("renda") as HTMLInputElement;
        if (inputRenda) {
            this.renda = parseFloat(inputRenda.value) || 0;
            this.atualizarResumo();
        }
    }

    adicionarDespesa(): void {
        const inputDesc = document.getElementById("descricao") as HTMLInputElement;
        const selectCat = document.getElementById("categoria") as HTMLSelectElement;
        const inputValor = document.getElementById("valor") as HTMLInputElement;

        if (!inputDesc || !selectCat || !inputValor) return;

        const nome = inputDesc.value.trim();
        const categoria = selectCat.value;
        const valor = parseFloat(inputValor.value) || 0;

        if (nome === "" || valor <= 0) {
            alert("Por favor, preencha a descrição e um valor válido!");
            return;
        }

        const novaDespesa = new Despesa(nome, valor, categoria);
        this.despesas.push(novaDespesa);

        // Limpa apenas os inputs de despesa após inserção
        inputDesc.value = "";
        inputValor.value = "";

        this.listarDespesas();
        this.atualizarResumo();
    }

    excluirDespesa(index: number): void {
        this.despesas.splice(index, 1);
        this.listarDespesas();
        this.atualizarResumo();
    }

    listarDespesas(): void {
        const tbody = document.getElementById("listaGastos");
        if (!tbody) return;

        tbody.innerHTML = "";

        this.despesas.forEach((despesa, index) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${despesa.getNome()}</td>
                <td>${despesa.getCategoria()}</td>
                <td>R$ ${despesa.getValor().toFixed(2)}</td>
                <td>
                    <button class="btn-excluir" data-id="${index}" style="padding: 4px 8px; background: #DC2626; font-size: 12px;">X</button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Vincula dinamicamente os eventos de exclusão
        tbody.querySelectorAll(".btn-excluir").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const target = e.currentTarget as HTMLButtonElement;
                const index = parseInt(target.getAttribute("data-id") || "0");
                this.excluirDespesa(index);
            });
        });
    }

    calcularTotal(): number {
        return this.despesas.reduce((acc, d) => acc + d.getValor(), 0);
    }

    calcularSaldo(): number {
        return this.renda - this.calcularTotal();
    }

    calcularPotes(): void {
        const container = document.getElementById("resultadoPotes");
        if (!container) return;

        if (this.renda === 0) {
            container.innerHTML = "<p style='font-size: 14px; opacity: 0.8;'>Defina sua renda para fracionar os potes.</p>";
            return;
        }

        container.innerHTML = `
            <div style="display: flex; flex-direction: column; gap: 5px; font-size: 14px;">
                <p><strong>Essenciais (55%):</strong> R$ ${this.metodoPotes.calcularEssenciais(this.renda).toFixed(2)}</p>
                <p><strong>Lazer (10%):</strong> R$ ${this.metodoPotes.calcularLazer(this.renda).toFixed(2)}</p>
                <p><strong>Educação (10%):</strong> R$ ${this.metodoPotes.calcularEducacao(this.renda).toFixed(2)}</p>
                <p><strong>Investimentos (10%):</strong> R$ ${this.metodoPotes.calcularInvestimentos(this.renda).toFixed(2)}</p>
                <p><strong>Longo Prazo (10%):</strong> R$ ${this.metodoPotes.calcularLongoPrazo(this.renda).toFixed(2)}</p>
                <p><strong>Doações (5%):</strong> R$ ${this.metodoPotes.calcularDoacoes(this.renda).toFixed(2)}</p>
            </div>
        `;
    }

    atualizarResumo(): void {
        const totalRendaEl = document.getElementById("totalRenda");
        const totalGastosEl = document.getElementById("totalGastos");
        const saldoFinalEl = document.getElementById("saldoFinal");

        if (totalRendaEl) totalRendaEl.textContent = `R$ ${this.renda.toFixed(2)}`;
        if (totalGastosEl) totalGastosEl.textContent = `R$ ${this.calcularTotal().toFixed(2)}`;

        const saldo = this.calcularSaldo();
        if (saldoFinalEl) {
            saldoFinalEl.textContent = `R$ ${saldo.toFixed(2)}`;
            // Altera dinamicamente a cor do card caso o saldo fique negativo
            saldoFinalEl.parentElement!.style.backgroundColor = saldo < 0 ? "#991B1B" : "#2563EB";
        }

        this.calcularPotes();
        this.atualizarResumoImposto();
    }

    atualizarResumoImposto(): void {
        const container = document.getElementById("resultadoImposto");
        if (!container) return;

        if (this.renda === 0) {
            container.innerHTML = "<p style='font-size: 14px; opacity: 0.8;'>Defina sua renda para avaliar o IR.</p>";
            return;
        }

        const infoIR = CalculadoraImposto.avaliarImposto(this.renda);
        container.innerHTML = `
            <div style="font-size: 14px; display: flex; flex-direction: column; gap: 5px;">
                <p><strong>Alíquota:</strong> ${infoIR.aliquota}</p>
                <p><strong>Retenção Estimada:</strong> R$ ${infoIR.imposto.toFixed(2)}</p>
                <p style="font-size: 11px; opacity: 0.8; margin-top: 5px;">*${infoIR.msg}</p>
            </div>
        `;
    }

    limparCampos(): void {
        this.renda = 0;
        this.despesas = [];

        const inputRenda = document.getElementById("renda") as HTMLInputElement;
        if (inputRenda) inputRenda.value = "";

        this.listarDespesas();
        this.atualizarResumo();
    }
}