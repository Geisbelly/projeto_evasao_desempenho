# Resultados

Gerados por `python src/run_experiments.py` (o notebook produz os mesmos números).

| Arquivo | Conteúdo |
|---|---|
| `cv_comparison.csv` | Macro-F1 na validação cruzada (média, desvio e melhores hiperparâmetros) dos 4 modelos nos 2 cenários |
| `cv_fold_scores.csv` | Macro-F1 de cada uma das 5 partições |
| `cv_ganho_cenario_B.csv` | Ganho do cenário B sobre o A, partição a partição |
| `final_test.json` | Avaliação final da versão atual: métricas, relatório por classe e matriz de confusão do modelo final |
| `bootstrap_teste.json` | Intervalo de 95% do macro-F1 no teste (20.000 reamostras das previsões do modelo final), gerado por `src/bootstrap_teste.py` |
| `experiment_metadata.json` | Atributos de cada cenário, sementes e configuração |
| `versao_1/` | Primeira execução (22/10), que avaliava os 8 modelos na mesma divisão de teste. Foi mantida só para comparação; ver `DIARIO.md`, sessão 2 |

Na versão atual, apenas o modelo final foi avaliado no teste. Como a mesma divisão já havia sido avaliada nos oito modelos da versão 1, o resultado atual não é totalmente independente do histórico do projeto. A validação cruzada também não é aninhada: as partições usadas para ajustar hiperparâmetros são as mesmas cujas médias aparecem nos resultados. Não escolham novos modelos com base no teste.
