
import { GoogleGenAI, Type } from "@google/genai";
import { SocialEntry, ViewMode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCaseInsight = async (entry: SocialEntry, mode: ViewMode) => {
  const systemInstruction = mode === ViewMode.PASTORAL
    ? "Você é um conselheiro cristão experiente auxiliando no ministério de assistência social. Baseado no relato, forneça uma breve orientação espiritual (com um versículo) e sugestões de apoio prático."
    : "Você é um assistente social técnico. Analise os dados socioeconômicos e o relato para sugerir encaminhamentos institucionais (CRAS, CREAS, Saúde) e orientações administrativas.";

  const prompt = `
    Dados do Atendido:
    Nome: ${entry.name}
    Relato: ${entry.description}
    Demanda: ${entry.demandType.join(", ")}
    Composição Familiar: ${entry.householdCount} pessoas.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Erro ao obter insights do Gemini:", error);
    return "Não foi possível gerar orientações automáticas no momento.";
  }
};

export const summarizeMonthlyReport = async (entries: SocialEntry[], mode: ViewMode) => {
  const context = entries.map(e => `- ${e.description} (Atendimento: ${e.actionsTaken.join(", ")})`).join("\n");
  
  const systemInstruction = mode === ViewMode.PASTORAL
    ? "Você é um coordenador de ministério pastoral. Resuma o impacto social das ações da igreja no último mês em um parágrafo inspirador para o boletim da igreja."
    : "Você é um gestor de assistência social. Resuma quantitativamente e qualitativamente os resultados alcançados para um relatório técnico institucional.";

  const prompt = `Resuma os seguintes atendimentos realizados no período:\n${context}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
      },
    });
    return response.text;
  } catch (error) {
    return "Erro ao sumarizar dados.";
  }
};
