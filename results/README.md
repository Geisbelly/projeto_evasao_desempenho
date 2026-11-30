# Resultados

Gerados por `python src/run_experiments.py` (o notebook produz os mesmos números).

| Arquivo | Conteúdo |
|---|---|
| `cv_comparison.csv` | Macro-F1 na validação cruzada (média, desvio e melhores hiperparâmetros) dos 4 modelos nos 2 cenários |
| `cv_fold_scores.csv` | Macro-F1 de cada uma das 5 partições |
| `cv_ganho_cenario_B.csv` | Ganho do cenário B sobre o A, partição a partição |
| `final_test.json` | Avaliação única no teste: métricas, relatório por classe e matriz de confusão do modelo final |
| `experiment_metadata.json` | Atributos de cada cenário, sementes e configuração |
| `versao_1/` | Primeira execução (26/10), que avaliava os 8 modelos no teste. Foi mantida só para comparação; ver `DIARIO.md`, sessão 2 |

O teste não deve ser usado para escolher modelo. Se mudarem algo, comparem pela validação cruzada.
