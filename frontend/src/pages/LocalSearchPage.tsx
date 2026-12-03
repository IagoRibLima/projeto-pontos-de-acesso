import { useState } from "react";
import type { FormEvent } from "react";

import type {
  Cenario,
  Configuracao,
  Metodo,
  ParametrosGenetico,
  ParametrosTempera,
  ResultadoBusca,
} from "../api";
import { NumberField } from "../components/NumberField";
import { SearchResult } from "../components/SearchResult";
import { SectionTitle } from "../components/SectionTitle";

interface LocalSearchPageProps {
  config: Configuracao | null;
  scenario: Cenario | null;
  result: ResultadoBusca | null;
  isLoading: boolean;
  onExecute: (
    method: Metodo,
    seed: number | null,
    temperaParameters?: ParametrosTempera,
    geneticParameters?: ParametrosGenetico,
  ) => Promise<void>;
  onClearResult: () => void;
}

interface AnnealingForm {
  temperatura_inicial: string;
  temperatura_final: string;
  taxa_resfriamento: string;
  iteracoes_por_temperatura: string;
}

const defaultAnnealing: AnnealingForm = {
  temperatura_inicial: "100",
  temperatura_final: "0.1",
  taxa_resfriamento: "0.95",
  iteracoes_por_temperatura: "100",
};

interface GeneticForm {
  tamanho_populacao: string;
  quantidade_geracoes: string;
  taxa_cruzamento: string;
  taxa_mutacao: string;
  taxa_elitismo: string;
}

const defaultGenetic: GeneticForm = {
  tamanho_populacao: "20",
  quantidade_geracoes: "8",
  taxa_cruzamento: "0.8",
  taxa_mutacao: "0.1",
  taxa_elitismo: "0.1",
};

export function LocalSearchPage({
  config,
  scenario,
  result,
  isLoading,
  onExecute,
  onClearResult,
}: LocalSearchPageProps) {
  const [method, setMethod] = useState<Metodo>("encosta");
  const [seed, setSeed] = useState("42");
  const [annealing, setAnnealing] = useState<AnnealingForm>(defaultAnnealing);
  const [genetic, setGenetic] = useState<GeneticForm>(defaultGenetic);

  function changeMethod(newMethod: Metodo) {
    setMethod(newMethod);
    onClearResult();
  }

  function changeAnnealingParameter(field: keyof AnnealingForm, value: string) {
    setAnnealing((current) => ({ ...current, [field]: value }));
    onClearResult();
  }

  function changeGeneticParameter(field: keyof GeneticForm, value: string) {
    setGenetic((current) => ({ ...current, [field]: value }));
    onClearResult();
  }

  function getAnnealingParameters(): ParametrosTempera | undefined {
    if (method !== "tempera") return undefined;

    return {
      temperatura_inicial: Number(annealing.temperatura_inicial),
      temperatura_final: Number(annealing.temperatura_final),
      taxa_resfriamento: Number(annealing.taxa_resfriamento),
      iteracoes_por_temperatura: Number(annealing.iteracoes_por_temperatura),
    };
  }

  function getGeneticParameters(): ParametrosGenetico | undefined {
    if (method !== "genetico") return undefined;

    return {
      tamanho_populacao: Number(genetic.tamanho_populacao),
      quantidade_geracoes: Number(genetic.quantidade_geracoes),
      taxa_cruzamento: Number(genetic.taxa_cruzamento),
      taxa_mutacao: Number(genetic.taxa_mutacao),
      taxa_elitismo: Number(genetic.taxa_elitismo),
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedSeed = seed === "" ? null : Number(seed);
    void onExecute(
      method,
      selectedSeed,
      getAnnealingParameters(),
      getGeneticParameters(),
    );
  }

  return (
    <>
      <SectionTitle
        eyebrow="ETAPA 02"
        title="Busca local"
        description="Execute o método a partir das posições do cenário carregado e compare a cobertura encontrada."
      />

      <section className="panel control-panel">
        <form onSubmit={handleSubmit}>
          <fieldset disabled={isLoading}>
            <div className="form-grid">
              <label className="input-label">
                Método
                <select
                  value={method}
                  onChange={(event) =>
                    changeMethod(event.target.value as Metodo)
                  }
                >
                  <option value="encosta">Subida de encosta</option>
                  <option disabled>
                    Subida de encosta com tentativas — indisponível
                  </option>
                  <option value="tempera">Têmpera simulada</option>
                  <option value="genetico">Algoritmo genético</option>
                </select>
              </label>

              {method === "tempera" && (
                <>
                  <NumberField
                    label="Temperatura inicial"
                    value={annealing.temperatura_inicial}
                    onChange={(value) =>
                      changeAnnealingParameter("temperatura_inicial", value)
                    }
                    min={0.001}
                    max={10000}
                    step="any"
                  />
                  <NumberField
                    label="Temperatura final"
                    value={annealing.temperatura_final}
                    onChange={(value) =>
                      changeAnnealingParameter("temperatura_final", value)
                    }
                    min={0.001}
                    step="any"
                  />
                  <NumberField
                    label="Fator redutor"
                    value={annealing.taxa_resfriamento}
                    onChange={(value) =>
                      changeAnnealingParameter("taxa_resfriamento", value)
                    }
                    min={0.000001}
                    max={0.999999}
                    step="any"
                  />
                  <NumberField
                    label="Iterações por temperatura"
                    value={annealing.iteracoes_por_temperatura}
                    onChange={(value) =>
                      changeAnnealingParameter(
                        "iteracoes_por_temperatura",
                        value,
                      )
                    }
                    min={1}
                    max={1000}
                  />
                  <NumberField
                    label="Semente (opcional)"
                    value={seed}
                    onChange={(value) => {
                      setSeed(value);
                      onClearResult();
                    }}
                    min={0}
                    max={4294967295}
                    optional
                  />
                </>
              )}

              {method === "genetico" && (
                <>
                  <NumberField
                    label="Tamanho da população"
                    value={genetic.tamanho_populacao}
                    onChange={(value) =>
                      changeGeneticParameter("tamanho_populacao", value)
                    }
                    min={4}
                    max={200}
                  />
                  <NumberField
                    label="Gerações"
                    value={genetic.quantidade_geracoes}
                    onChange={(value) =>
                      changeGeneticParameter("quantidade_geracoes", value)
                    }
                    min={1}
                    max={200}
                  />
                  <NumberField
                    label="Taxa de cruzamento"
                    value={genetic.taxa_cruzamento}
                    onChange={(value) =>
                      changeGeneticParameter("taxa_cruzamento", value)
                    }
                    min={0}
                    max={1}
                    step="any"
                  />
                  <NumberField
                    label="Taxa de mutação"
                    value={genetic.taxa_mutacao}
                    onChange={(value) =>
                      changeGeneticParameter("taxa_mutacao", value)
                    }
                    min={0}
                    max={1}
                    step="any"
                  />
                  <NumberField
                    label="Taxa de elitismo"
                    value={genetic.taxa_elitismo}
                    onChange={(value) =>
                      changeGeneticParameter("taxa_elitismo", value)
                    }
                    min={0.01}
                    max={0.99}
                    step="any"
                  />
                  <NumberField
                    label="Semente (opcional)"
                    value={seed}
                    onChange={(value) => {
                      setSeed(value);
                      onClearResult();
                    }}
                    min={0}
                    max={4294967295}
                    optional
                  />
                </>
              )}

              <div className="method-info">
                <b>
                  {method === "tempera"
                    ? "Exploração probabilística"
                    : method === "genetico"
                      ? "Busca evolutiva"
                      : "Busca gulosa"}
                </b>
                <span>
                  {method === "tempera"
                    ? "Aceita soluções piores de forma controlada e retorna a melhor encontrada."
                    : method === "genetico"
                      ? "Evolui uma população de soluções por seleção, cruzamento, mutação e elitismo."
                      : "Avança pela melhor solução da vizinhança."}
                </span>
              </div>
            </div>

            {!scenario && (
              <p className="helper">
                Gere um cenário em Configurações para habilitar a execução.
              </p>
            )}

            <div className="actions">
              <button
                className="primary"
                type="submit"
                disabled={!scenario || !config?.metodos.includes(method)}
              >
                {isLoading ? "Executando…" : "Executar método"} <b>→</b>
              </button>
            </div>
          </fieldset>
        </form>
      </section>

      <SearchResult result={result} isLoading={isLoading} />
    </>
  );
}
