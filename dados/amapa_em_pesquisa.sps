* Amapá em Pesquisa: sintaxe SPSS para importar os arquivos CSV.
* Criação do site: Luana Darby Nayrra da Silva Barbosa, professora e pesquisadora da Unifap.
* Gerado em 2026-12-27. Troque o caminho abaixo pela pasta onde salvou os .csv.
SET UNICODE=ON.
FILE HANDLE dados /NAME='C:\amapa_em_pesquisa'.

GET DATA /TYPE=TXT /FILE='dados/areas.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=area_cod F8.0 area_id A8 area_nome A36.
DATASET NAME areas.
VARIABLE LABELS area_cod 'Código da área' /area_id 'Sigla da área' /area_nome 'Nome da área'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/tipos.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=tipo_cod F8.0 tipo_id A8 tipo_nome A29.
DATASET NAME tipos.
VARIABLE LABELS tipo_cod 'Código do tipo de material' /tipo_id 'Sigla do tipo' /tipo_nome 'Tipo de material'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/obras.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=obra_id F8.0 ano F8.0 titulo A115 autor A57 tipo_cod F8.0 area_cod F8.0 descricao A96 link A108 temas A56.
DATASET NAME obras.
VARIABLE LABELS obra_id 'Identificador da obra' /ano 'Ano de publicação' /titulo 'Título' /autor 'Autor ou instituição' /tipo_cod 'Tipo de material (código)' /area_cod 'Área do conhecimento (código)' /descricao 'Descrição' /link 'Link de acesso' /temas 'Temas, separados por ponto e vírgula'.
VALUE LABELS area_cod 1 'Ciências humanas' 2 'Saberes tradicionais' 3 'Ciências biológicas' 4 'Ciências da saúde' 5 'Ciências sociais aplicadas' 6 'Economia e geração de valor' 7 'Segurança, fronteira e violência' 8 'Meio ambiente e clima' 9 'Ciências exatas e tecnológicas' 10 'Ciências agrárias e pesca' 11 'Letras e linguística' 12 'Filosofia' 13 'Educação' 14 'Artes e cultura' 15 'Moda e design'.
VALUE LABELS tipo_cod 1 'Artigos e papers' 2 'Teses, dissertações e TCC' 3 'Jornais e sites' 4 'Livros' 5 'Documentos oficiais' 6 'Mapas' 7 'Dados e biodiversidade'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/obra_temas.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=obra_id F8.0 tema A21.
DATASET NAME obra_temas.
VARIABLE LABELS obra_id 'Identificador da obra' /tema 'Tema'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/conexoes.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=origem_id F8.0 destino_id F8.0 peso F8.0 temas_comuns A41.
DATASET NAME conexoes.
VARIABLE LABELS origem_id 'Obra de origem' /destino_id 'Obra de destino' /peso 'Número de temas em comum' /temas_comuns 'Temas em comum'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/bases.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=base_id F8.0 nome A47 descricao A93 regiao A17 tipos A15 link A238.
DATASET NAME bases.
VARIABLE LABELS base_id 'Identificador da base' /nome 'Nome da base' /descricao 'Descrição' /regiao 'Região' /tipos 'Tipos de material' /link 'Endereço'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/lugares.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=lugar_id F8.0 nome A47 cat_cod F8.0 categoria A27 latitude F10.5 longitude F10.5 descricao A79.
DATASET NAME lugares.
VARIABLE LABELS lugar_id 'Identificador do lugar' /nome 'Nome' /cat_cod 'Categoria (código)' /categoria 'Categoria' /latitude 'Latitude aproximada' /longitude 'Longitude aproximada' /descricao 'Descrição'.
VALUE LABELS cat_cod 1 'Municípios' 2 'Terras indígenas' 3 'Unidades de conservação' 4 'Comunidades remotas'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/mapas_historicos.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=mapa_id F8.0 periodo A22 data_texto A20 titulo A94 onde_esta A165 area_retratada A109 lacuna A198 lat_min F10.5 lon_min F10.5 lat_max F10.5 lon_max F10.5.
DATASET NAME mapas_historicos.
VARIABLE LABELS mapa_id 'Identificador do mapa' /periodo 'Século' /data_texto 'Data' /titulo 'Título' /onde_esta 'Onde o original está guardado' /area_retratada 'Área retratada' /lacuna 'O que falta pesquisar' /lat_min 'Latitude mínima' /lon_min 'Longitude mínima' /lat_max 'Latitude máxima' /lon_max 'Longitude máxima'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/lacunas.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=lacuna_id F8.0 tema A54 descricao A155 termo_busca A67.
DATASET NAME lacunas.
VARIABLE LABELS lacuna_id 'Identificador' /tema 'Tema pouco pesquisado' /descricao 'Descrição' /termo_busca 'Termo de busca sugerido'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/possibilidades_mapa.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=poss_id F8.0 lugar_id F8.0 titulo A40 descricao A120 termo_busca A45.
DATASET NAME possibilidades_mapa.
VARIABLE LABELS poss_id 'Identificador' /lugar_id 'Lugar (identificador)' /titulo 'Possibilidade de pesquisa' /descricao 'Descrição' /termo_busca 'Termo de busca sugerido'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/chuva_macapa.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=mes_num F8.0 mes A11 chuva_mm_aprox F8.0.
DATASET NAME chuva_macapa.
VARIABLE LABELS mes_num 'Mês (número)' /mes 'Mês' /chuva_mm_aprox 'Chuva média aproximada (mm)'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/panorama.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=topico_id A8 grupo A8 topico A35 situacao A44 ponto_num F8.0 ponto A271 atualizado_em A9.
DATASET NAME panorama.
VARIABLE LABELS topico_id 'Sigla do tema' /grupo 'Grupo do tema: eco (economia), cie (ciência e ambiente), soc (sociedade e política)' /topico 'Tema' /situacao 'Situação resumida' /ponto_num 'Número do ponto' /ponto 'Ponto do panorama' /atualizado_em 'Mês da atualização'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/panorama_fontes.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=topico_id A8 fonte A64 link A198.
DATASET NAME panorama_fontes.
VARIABLE LABELS topico_id 'Sigla do tema' /fonte 'Fonte' /link 'Link'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/legislacao.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=norma_id F8.0 tipo A49 numero A14 data A12 ementa A183 tema A30 link A125.
DATASET NAME legislacao.
VARIABLE LABELS norma_id 'Identificador' /tipo 'Tipo de norma' /numero 'Número' /data 'Data (AAAA-MM-DD ou ano)' /ementa 'Ementa resumida' /tema 'Tema' /link 'Link do texto'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/indicadores.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=indicador_id F8.0 grupo A27 valor A19 indicador A56 detalhe A115 fonte A62 link A184 atualizado A12.
DATASET NAME indicadores.
VARIABLE LABELS indicador_id 'Identificador do indicador' /grupo 'Grupo' /valor 'Valor publicado' /indicador 'Indicador' /detalhe 'Detalhe' /fonte 'Fonte oficial' /link 'Link da fonte' /atualizado 'Data da atualização'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/municipios.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=municipio_id F8.0 municipio A25 ano_criacao F8.0 ato_criacao A103 desmembrado_de A18 ano_instalacao F8.0.
DATASET NAME municipios.
VARIABLE LABELS municipio_id 'Identificador' /municipio 'Município' /ano_criacao 'Ano de criação' /ato_criacao 'Ato legal de criação' /desmembrado_de 'Município de origem' /ano_instalacao 'Ano de instalação'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/municipios_decadas.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=decada F8.0 periodo A28 n_municipios F8.0 titulo A34 municipios A209 criados_na_decada A101 fatos A424 fontes A226.
DATASET NAME municipios_decadas.
VARIABLE LABELS decada 'Ano inicial do período' /periodo 'Período' /n_municipios 'Número de municípios (vilas e cidades com câmara)' /titulo 'Resumo da década' /municipios 'Municípios existentes (vazio = igual à década anterior)' /criados_na_decada 'Municípios criados na década' /fatos 'Fatos da década' /fontes 'Links das fontes'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/rede_politica_pessoas.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=pessoa_id F8.0 sigla A8 nome A39 nome_completo A42 familia A20 parente_sem_cargo F8.0 cargos A194 atividade_empresarial_noticiada A203 fontes A288.
DATASET NAME rede_politica_pessoas.
VARIABLE LABELS pessoa_id 'Identificador' /sigla 'Sigla usada nas ligações' /nome 'Nome público' /nome_completo 'Nome completo' /familia 'Família política' /parente_sem_cargo 'Parente sem cargo que liga famílias (1 = sim)' /cargos 'Cargos e candidaturas' /atividade_empresarial_noticiada 'Atividade empresarial noticiada' /fontes 'Links das fontes'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/rede_politica_ligacoes.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=ligacao_id F8.0 origem A8 destino A8 tipo A10 descricao A152 ano F8.0 fonte A80 link A199.
DATASET NAME rede_politica_ligacoes.
VARIABLE LABELS ligacao_id 'Identificador' /origem 'Sigla da pessoa de origem' /destino 'Sigla da pessoa de destino' /tipo 'Tipo: familia, apoio, nomeacao ou relato (parentesco sem fonte pública)' /descricao 'Descrição da ligação' /ano 'Ano' /fonte 'Fonte' /link 'Link da fonte'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/temas_pesquisados.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=tema_id A8 grupo A39 tema A46 trabalhos F8.0 termo_busca A55.
DATASET NAME temas_pesquisados.
VARIABLE LABELS tema_id 'Identificador do tema no OpenAlex' /grupo 'Agrupamento' /tema 'Tema' /trabalhos 'Trabalhos com Amapá no título ou resumo (2000–2026)' /termo_busca 'Termo de busca sugerido'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/investimentos.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=investimento_id F8.0 empresa A64 setor A35 local A54 valor_anunciado A140 descricao A138 fontes A367.
DATASET NAME investimentos.
VARIABLE LABELS investimento_id 'Posição na lista (maior valor anunciado = 1)' /empresa 'Empresa ou projeto' /setor 'Setor' /local 'Onde' /valor_anunciado 'Valor anunciado (texto da fonte)' /descricao 'Descrição' /fontes 'Links das fontes'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/eleitorado_cor_raca.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=cor_raca_id F8.0 cor_raca A12 eleitores F8.0 percentual F10.5.
DATASET NAME eleitorado_cor_raca.
VARIABLE LABELS cor_raca_id 'Código' /cor_raca 'Cor ou raça declarada' /eleitores 'Número de eleitores' /percentual 'Percentual do eleitorado com cor ou raça declarada'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/linha_do_tempo.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=evento_id F8.0 ano F8.0 periodo A24 titulo A77 descricao A289 fontes A333.
DATASET NAME linha_do_tempo.
VARIABLE LABELS evento_id 'Código do fato' /ano 'Ano' /periodo 'Período' /titulo 'Fato' /descricao 'Descrição' /fontes 'Fontes e links'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/populacao_censos.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=ano F8.0 populacao F8.0 tipo A12.
DATASET NAME populacao_censos.
VARIABLE LABELS ano 'Ano' /populacao 'População residente' /tipo 'Censo ou estimativa do IBGE'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/agrupamentos_pesquisa.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=grupo_id A8 grupo A39 temas F8.0 trabalhos F8.0 percentual_do_total F10.5.
DATASET NAME agrupamentos_pesquisa.
VARIABLE LABELS grupo_id 'Código do agrupamento' /grupo 'Agrupamento' /temas 'Número de temas' /trabalhos 'Trabalhos (tema principal, 2000–2026)' /percentual_do_total 'Percentual dos 8.700 trabalhos'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/solo_fatos.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=fato_id F8.0 valor A21 descricao A50 detalhe A85 fontes A415.
DATASET NAME solo_fatos.
VARIABLE LABELS fato_id 'Código' /valor 'Valor' /descricao 'O que o número mostra' /detalhe 'Detalhe' /fontes 'Fontes e links'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/solo_desafios.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=desafio_id F8.0 setor A27 desafio A48 explicacao A198 fontes A388.
DATASET NAME solo_desafios.
VARIABLE LABELS desafio_id 'Código' /setor 'Setor afetado' /desafio 'Desafio' /explicacao 'Por que é um desafio' /fontes 'Fontes e links'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/porto_santana_cargas.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=carga_id F8.0 carga A42 percentual_2025 F8.0.
DATASET NAME porto_santana_cargas.
VARIABLE LABELS carga_id 'Código' /carga 'Carga' /percentual_2025 'Percentual da movimentação do porto de Santana em 2025'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/rodovias_federais.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=rodovia A8 km_pavimentados F8.0 km_sem_asfalto F8.0 km_total F8.0.
DATASET NAME rodovias_federais.
VARIABLE LABELS rodovia 'Rodovia' /km_pavimentados 'Quilômetros asfaltados' /km_sem_asfalto 'Quilômetros sem asfalto' /km_total 'Quilômetros implantados no Amapá'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/soja_producao.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=safra A9 producao_mil_t F10.5.
DATASET NAME soja_producao.
VARIABLE LABELS safra 'Safra' /producao_mil_t 'Produção de soja no Amapá (mil toneladas)'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/fertilidade_municipios.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=municipio_id F8.0 municipio A25 grupo_fertilidade A61.
DATASET NAME fertilidade_municipios.
VARIABLE LABELS municipio_id 'Código' /municipio 'Município' /grupo_fertilidade 'Grupo de fertilidade do solo (Melém Júnior et al., 2008)'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/ensino_indicadores.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=indicador_id F8.0 instituicao A50 indicador A147 valor F8.0 valor_texto A16 ano A9 fonte A83 link A166.
DATASET NAME ensino_indicadores.
VARIABLE LABELS indicador_id 'Código' /instituicao 'Instituição' /indicador 'Indicador' /valor 'Valor (número; vazio quando não é numérico)' /valor_texto 'Valor como aparece na fonte' /ano 'Ano do dado' /fonte 'Fonte' /link 'Link da fonte'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/ensino_censo2024.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=instituicao A28 matriculas_graduacao F8.0 docentes F8.0 docentes_doutores F8.0 percentual_doutores F10.5.
DATASET NAME ensino_censo2024.
VARIABLE LABELS instituicao 'Instituição' /matriculas_graduacao 'Matrículas na graduação' /docentes 'Docentes' /docentes_doutores 'Docentes doutores' /percentual_doutores 'Percentual de doutores'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/servidores_resumo.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=ano F8.0 efetivos F8.0 contratados F8.0 somente_comissionados F8.0 estagiarios F8.0 total F8.0 total_direta F8.0 total_indireta F8.0.
DATASET NAME servidores_resumo.
VARIABLE LABELS ano 'Ano' /efetivos 'Efetivos (estatutários)' /contratados 'Contratados (sem vínculo permanente e CLT)' /somente_comissionados 'Somente comissionados' /estagiarios 'Estagiários' /total 'Total do Executivo estadual' /total_direta 'Total na administração direta' /total_indireta 'Total na administração indireta'.
EXECUTE.

GET DATA /TYPE=TXT /FILE='dados/servidores_vinculos.csv' /ENCODING='UTF8' /DELCASE=LINE /DELIMITERS="," /QUALIFIER='"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2
  /VARIABLES=registro_id F8.0 ano F8.0 administracao A10 vinculo A25 pessoas F8.0.
DATASET NAME servidores_vinculos.
VARIABLE LABELS registro_id 'Código' /ano 'Ano' /administracao 'Administração (direta ou indireta)' /vinculo 'Tipo de vínculo (IBGE)' /pessoas 'Pessoas'.
EXECUTE.

* Exemplo: frequência de obras por área.
DATASET ACTIVATE obras.
FREQUENCIES VARIABLES=area_cod tipo_cod.
