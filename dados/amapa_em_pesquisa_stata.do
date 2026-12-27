* Amapá em Pesquisa – Stata (2026-12-27). Coloque os .csv na mesma pasta deste arquivo.
import delimited "areas.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable area_cod "Código da área"
label variable area_id "Sigla da área"
label variable area_nome "Nome da área"
save "areas.dta", replace

import delimited "tipos.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable tipo_cod "Código do tipo de material"
label variable tipo_id "Sigla do tipo"
label variable tipo_nome "Tipo de material"
save "tipos.dta", replace

import delimited "obras.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable obra_id "Identificador da obra"
label variable ano "Ano de publicação"
label variable titulo "Título"
label variable autor "Autor ou instituição"
label variable tipo_cod "Tipo de material (código)"
label variable area_cod "Área do conhecimento (código)"
label variable descricao "Descrição"
label variable link "Link de acesso"
label variable temas "Temas, separados por ponto e vírgula"
save "obras.dta", replace

import delimited "obra_temas.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable obra_id "Identificador da obra"
label variable tema "Tema"
save "obra_temas.dta", replace

import delimited "conexoes.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable origem_id "Obra de origem"
label variable destino_id "Obra de destino"
label variable peso "Número de temas em comum"
label variable temas_comuns "Temas em comum"
save "conexoes.dta", replace

import delimited "bases.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable base_id "Identificador da base"
label variable nome "Nome da base"
label variable descricao "Descrição"
label variable regiao "Região"
label variable tipos "Tipos de material"
label variable link "Endereço"
save "bases.dta", replace

import delimited "lugares.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable lugar_id "Identificador do lugar"
label variable nome "Nome"
label variable cat_cod "Categoria (código)"
label variable categoria "Categoria"
label variable latitude "Latitude aproximada"
label variable longitude "Longitude aproximada"
label variable descricao "Descrição"
save "lugares.dta", replace

import delimited "mapas_historicos.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable mapa_id "Identificador do mapa"
label variable periodo "Século"
label variable data_texto "Data"
label variable titulo "Título"
label variable onde_esta "Onde o original está guardado"
label variable area_retratada "Área retratada"
label variable lacuna "O que falta pesquisar"
label variable lat_min "Latitude mínima"
label variable lon_min "Longitude mínima"
label variable lat_max "Latitude máxima"
label variable lon_max "Longitude máxima"
save "mapas_historicos.dta", replace

import delimited "lacunas.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable lacuna_id "Identificador"
label variable tema "Tema pouco pesquisado"
label variable descricao "Descrição"
label variable termo_busca "Termo de busca sugerido"
save "lacunas.dta", replace

import delimited "possibilidades_mapa.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable poss_id "Identificador"
label variable lugar_id "Lugar (identificador)"
label variable titulo "Possibilidade de pesquisa"
label variable descricao "Descrição"
label variable termo_busca "Termo de busca sugerido"
save "possibilidades_mapa.dta", replace

import delimited "chuva_macapa.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable mes_num "Mês (número)"
label variable mes "Mês"
label variable chuva_mm_aprox "Chuva média aproximada (mm)"
save "chuva_macapa.dta", replace

import delimited "panorama.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable topico_id "Sigla do tema"
label variable grupo "Grupo do tema: eco (economia), cie (ciência e ambiente), soc (sociedade e políti"
label variable topico "Tema"
label variable situacao "Situação resumida"
label variable ponto_num "Número do ponto"
label variable ponto "Ponto do panorama"
label variable atualizado_em "Mês da atualização"
save "panorama.dta", replace

import delimited "panorama_fontes.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable topico_id "Sigla do tema"
label variable fonte "Fonte"
label variable link "Link"
save "panorama_fontes.dta", replace

import delimited "legislacao.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable norma_id "Identificador"
label variable tipo "Tipo de norma"
label variable numero "Número"
label variable data "Data (AAAA-MM-DD ou ano)"
label variable ementa "Ementa resumida"
label variable tema "Tema"
label variable link "Link do texto"
save "legislacao.dta", replace

import delimited "indicadores.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable indicador_id "Identificador do indicador"
label variable grupo "Grupo"
label variable valor "Valor publicado"
label variable indicador "Indicador"
label variable detalhe "Detalhe"
label variable fonte "Fonte oficial"
label variable link "Link da fonte"
label variable atualizado "Data da atualização"
save "indicadores.dta", replace

import delimited "municipios.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable municipio_id "Identificador"
label variable municipio "Município"
label variable ano_criacao "Ano de criação"
label variable ato_criacao "Ato legal de criação"
label variable desmembrado_de "Município de origem"
label variable ano_instalacao "Ano de instalação"
save "municipios.dta", replace

import delimited "municipios_decadas.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable decada "Ano inicial do período"
label variable periodo "Período"
label variable n_municipios "Número de municípios (vilas e cidades com câmara)"
label variable titulo "Resumo da década"
label variable municipios "Municípios existentes (vazio = igual à década anterior)"
label variable criados_na_decada "Municípios criados na década"
label variable fatos "Fatos da década"
label variable fontes "Links das fontes"
save "municipios_decadas.dta", replace

import delimited "rede_politica_pessoas.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable pessoa_id "Identificador"
label variable sigla "Sigla usada nas ligações"
label variable nome "Nome público"
label variable nome_completo "Nome completo"
label variable familia "Família política"
label variable parente_sem_cargo "Parente sem cargo que liga famílias (1 = sim)"
label variable cargos "Cargos e candidaturas"
label variable atividade_empresarial_noticiada "Atividade empresarial noticiada"
label variable fontes "Links das fontes"
save "rede_politica_pessoas.dta", replace

import delimited "rede_politica_ligacoes.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable ligacao_id "Identificador"
label variable origem "Sigla da pessoa de origem"
label variable destino "Sigla da pessoa de destino"
label variable tipo "Tipo: familia, apoio, nomeacao ou relato (parentesco sem fonte pública)"
label variable descricao "Descrição da ligação"
label variable ano "Ano"
label variable fonte "Fonte"
label variable link "Link da fonte"
save "rede_politica_ligacoes.dta", replace

import delimited "temas_pesquisados.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable tema_id "Identificador do tema no OpenAlex"
label variable grupo "Agrupamento"
label variable tema "Tema"
label variable trabalhos "Trabalhos com Amapá no título ou resumo (2000–2026)"
label variable termo_busca "Termo de busca sugerido"
save "temas_pesquisados.dta", replace

import delimited "investimentos.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable investimento_id "Posição na lista (maior valor anunciado = 1)"
label variable empresa "Empresa ou projeto"
label variable setor "Setor"
label variable local "Onde"
label variable valor_anunciado "Valor anunciado (texto da fonte)"
label variable descricao "Descrição"
label variable fontes "Links das fontes"
save "investimentos.dta", replace

import delimited "eleitorado_cor_raca.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable cor_raca_id "Código"
label variable cor_raca "Cor ou raça declarada"
label variable eleitores "Número de eleitores"
label variable percentual "Percentual do eleitorado com cor ou raça declarada"
save "eleitorado_cor_raca.dta", replace

import delimited "linha_do_tempo.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable evento_id "Código do fato"
label variable ano "Ano"
label variable periodo "Período"
label variable titulo "Fato"
label variable descricao "Descrição"
label variable fontes "Fontes e links"
save "linha_do_tempo.dta", replace

import delimited "populacao_censos.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable ano "Ano"
label variable populacao "População residente"
label variable tipo "Censo ou estimativa do IBGE"
save "populacao_censos.dta", replace

import delimited "agrupamentos_pesquisa.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable grupo_id "Código do agrupamento"
label variable grupo "Agrupamento"
label variable temas "Número de temas"
label variable trabalhos "Trabalhos (tema principal, 2000–2026)"
label variable percentual_do_total "Percentual dos 8.700 trabalhos"
save "agrupamentos_pesquisa.dta", replace

import delimited "solo_fatos.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable fato_id "Código"
label variable valor "Valor"
label variable descricao "O que o número mostra"
label variable detalhe "Detalhe"
label variable fontes "Fontes e links"
save "solo_fatos.dta", replace

import delimited "solo_desafios.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable desafio_id "Código"
label variable setor "Setor afetado"
label variable desafio "Desafio"
label variable explicacao "Por que é um desafio"
label variable fontes "Fontes e links"
save "solo_desafios.dta", replace

import delimited "porto_santana_cargas.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable carga_id "Código"
label variable carga "Carga"
label variable percentual_2025 "Percentual da movimentação do porto de Santana em 2025"
save "porto_santana_cargas.dta", replace

import delimited "rodovias_federais.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable rodovia "Rodovia"
label variable km_pavimentados "Quilômetros asfaltados"
label variable km_sem_asfalto "Quilômetros sem asfalto"
label variable km_total "Quilômetros implantados no Amapá"
save "rodovias_federais.dta", replace

import delimited "soja_producao.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable safra "Safra"
label variable producao_mil_t "Produção de soja no Amapá (mil toneladas)"
save "soja_producao.dta", replace

import delimited "fertilidade_municipios.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable municipio_id "Código"
label variable municipio "Município"
label variable grupo_fertilidade "Grupo de fertilidade do solo (Melém Júnior et al., 2008)"
save "fertilidade_municipios.dta", replace

import delimited "ensino_indicadores.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable indicador_id "Código"
label variable instituicao "Instituição"
label variable indicador "Indicador"
label variable valor "Valor (número; vazio quando não é numérico)"
label variable valor_texto "Valor como aparece na fonte"
label variable ano "Ano do dado"
label variable fonte "Fonte"
label variable link "Link da fonte"
save "ensino_indicadores.dta", replace

import delimited "ensino_censo2024.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable instituicao "Instituição"
label variable matriculas_graduacao "Matrículas na graduação"
label variable docentes "Docentes"
label variable docentes_doutores "Docentes doutores"
label variable percentual_doutores "Percentual de doutores"
save "ensino_censo2024.dta", replace

import delimited "servidores_resumo.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable ano "Ano"
label variable efetivos "Efetivos (estatutários)"
label variable contratados "Contratados (sem vínculo permanente e CLT)"
label variable somente_comissionados "Somente comissionados"
label variable estagiarios "Estagiários"
label variable total "Total do Executivo estadual"
label variable total_direta "Total na administração direta"
label variable total_indireta "Total na administração indireta"
save "servidores_resumo.dta", replace

import delimited "servidores_vinculos.csv", encoding(UTF-8) varnames(1) bindquote(strict) clear
label variable registro_id "Código"
label variable ano "Ano"
label variable administracao "Administração (direta ou indireta)"
label variable vinculo "Tipo de vínculo (IBGE)"
label variable pessoas "Pessoas"
save "servidores_vinculos.dta", replace

