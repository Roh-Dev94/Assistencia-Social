
import { SocialEntry } from "../types";

export const exportToExcel = (entries: SocialEntry[], filename: string = "relatorio_amor_em_acao.xls") => {
  if (entries.length === 0) return;

  // Estilos avançados para o Excel reconhecer a formatação
  const styles = `
    <style>
      /* Estilos Gerais */
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
      table { border-collapse: collapse; width: 100%; }
      
      /* Cabeçalho do Relatório */
      .report-header { 
        background-color: #f8fafc; 
        color: #1e3a8a; 
        font-size: 18px; 
        font-weight: bold; 
        padding: 20px; 
        text-align: center;
        border-bottom: 3px solid #2563eb;
      }
      
      /* Cabeçalho da Tabela */
      th { 
        background-color: #1e3a8a; 
        color: #ffffff; 
        padding: 12px 8px; 
        text-align: left; 
        font-size: 11px; 
        text-transform: uppercase;
        border: 1px solid #0f172a;
      }
      
      /* Células de Dados */
      td { 
        border: 1px solid #e2e8f0; 
        padding: 10px 8px; 
        font-size: 10px; 
        vertical-align: top;
        color: #334155;
      }
      
      /* Linhas Alternadas (Zebra) */
      tr:nth-child(even) { background-color: #f1f5f9; }
      
      /* Destaques */
      .name-cell { font-weight: bold; color: #1e40af; }
      .tag { 
        background-color: #dbeafe; 
        color: #1e40af; 
        padding: 2px 5px; 
        border-radius: 4px; 
        font-size: 9px;
      }
      .date-cell { white-space: nowrap; color: #64748b; }
    </style>
  `;

  const headers = [
    "DATA", "NOME COMPLETO", "CONTATO", "ENDEREÇO", "PERFIL FAMILIAR", 
    "DEMANDAS", "RELATO DO CASO", "SOLICITAÇÃO", "AÇÕES REALIZADAS", 
    "RESPONSÁVEL", "STATUS"
  ];

  const tableRows = entries.map(entry => {
    const profile = [
      entry.hasChildren ? "Crianças" : "", 
      entry.hasElderly ? "Idosos" : "",
      `Membros: ${entry.householdCount}`
    ].filter(Boolean).join(" | ");

    return `
      <tr>
        <td class="date-cell">${new Date(entry.timestamp).toLocaleDateString('pt-BR')}</td>
        <td class="name-cell">${entry.name.toUpperCase()}</td>
        <td>${entry.phone || "-"}</td>
        <td>${entry.address || "-"}</td>
        <td>${profile}</td>
        <td>${(entry.demandType || []).join(", ")}</td>
        <td style="width: 300px; white-space: normal;">${(entry.description || "").replace(/\n/g, "<br>")}</td>
        <td>${entry.requestDetails || "-"}</td>
        <td>${(entry.actionsTaken || []).join(", ")}</td>
        <td>${entry.responsibleName}</td>
        <td style="font-weight: bold; color: ${entry.followUpDate ? '#ca8a04' : '#16a34a'}">
          ${entry.followUpDate ? 'Pendente' : 'Concluído'}
        </td>
      </tr>
    `;
  }).join("");

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head>
        <meta charset="utf-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Atendimentos Sociais</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        ${styles}
      </head>
      <body>
        <table>
          <thead>
            <tr>
              <th colspan="${headers.length}" class="report-header">
                AMOR EM AÇÃO - RELATÓRIO DE ATENDIMENTOS SOCIAIS (${new Date().toLocaleDateString('pt-BR')})
              </th>
            </tr>
            <tr>
              ${headers.map(h => `<th>${h}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
