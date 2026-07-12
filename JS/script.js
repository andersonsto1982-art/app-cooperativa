function obterTextoOuValor(id) {
            const elemento = document.getElementById(id);
            if (!elemento) return '';
            
            // Se for um select, pega o texto visível em vez do value (ex: "Home Care" ao invés de "homecare")
            if (elemento.tagName === 'SELECT') {
                if (elemento.value === 'selecionar') return 'Não informado';
                return elemento.options[elemento.selectedIndex].text;
            }
            
            return elemento.value.trim() || 'Não informado';
        }

        function gerarPDF(event) {
            // Impede o formulário de recarregar a página ao clicar no botão
            event.preventDefault();

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Configurações de estilo do PDF
            doc.setFont("Helvetica", "bold");
            doc.setFontSize(22);
            doc.setTextColor(26, 95, 122); // Cor azul do cabeçalho original
            doc.text("Relatório de Plantão - Data Home Care", 20, 25);
            
            // Linha divisória
            doc.setDrawColor(238, 242, 245);
            doc.setLineWidth(1);
            doc.line(20, 32, 190, 32);

            // Corpo do texto
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(12);
            doc.setTextColor(51, 51, 51);

            let y = 45; // Posição vertical inicial para começar a listar os dados
            const espacamento = 10; // Espaço entre as linhas

            // Função auxiliar para adicionar linhas organizadas ao PDF
            function adicionarLinha(label, id) {
                const valor = obterTextoOuValor(id);
                doc.setFont("Helvetica", "bold");
                doc.text(`${label}:`, 20, y);
                doc.setFont("Helvetica", "normal");
                
                // Se for a observação (texto longo), formata para não quebrar a folha
                if(id === 'observacao') {
                    const linhasTexto = doc.splitTextToSize(valor, 120);
                    doc.text(linhasTexto, 65, y);
                    y += (linhasTexto.length * 6) + 4;
                } else {
                    doc.text(valor, 65, y);
                    y += espacamento;
                }
            }

            // Mapeia os dados coletados para o documento
            adicionarLinha("Nome da Técnica", "tecnica");
            adicionarLinha("Tipo de Suporte", "tipo");
            adicionarLinha("Cooperativa", "nome");
            adicionarLinha("Tipo de Cooperativa", "opcao");
            adicionarLinha("Nome do Paciente", "paciente");
            adicionarLinha("Quadro do Paciente", "quadroDopaciente");
            adicionarLinha("Local do Plantão", "local");
            adicionarLinha("Valor do Plantão", "valor");
            adicionarLinha("Data do Plantão", "data");
            adicionarLinha("Tipo de Plantão", "tipoPlantao");
            adicionarLinha("Início do Plantão", "horario");
            adicionarLinha("Fim do Plantão", "horarioFim");
            adicionarLinha("Observação", "observacao");

            // Rodapé do documento
            y += 10;
            doc.setDrawColor(238, 242, 245);
            doc.line(20, y, 190, y);
            
            y += 10;
            doc.setFontSize(10);
            doc.setFont("Helvetica", "italic");
            doc.setTextColor(120, 120, 120);
            
            const dataAtual = new Date().toLocaleDateString('pt-BR');
            doc.text(`Documento gerado automaticamente em ${dataAtual}.`, 20, y);

            // Nome do arquivo gerado baseado no nome do paciente
            const nomePaciente = obterTextoOuValor("paciente").replace(/\s+/g, '_');
            const nomeArquivo = nomePaciente !== 'Não_informado' ? `plantao_${nomePaciente}.pdf` : 'relatorio_plantao.pdf';

            // Baixa o arquivo PDF
            doc.save(nomeArquivo);
        }