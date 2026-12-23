# Amapá em Pesquisa: script R para importar os arquivos CSV
# Criação do site: Luana Darby Nayrra da Silva Barbosa, professora e pesquisadora da Unifap.
# Gerado em 2026-12-23. Salve os .csv numa pasta "dados" ao lado deste script.

pasta <- "dados"
ler <- function(n) read.csv(file.path(pasta, paste0(n, ".csv")), encoding = "UTF-8", fileEncoding = "UTF-8", stringsAsFactors = FALSE, na.strings = "")
amapa <- list()

amapa$areas <- ler("areas")
attr(amapa$areas, "rotulos") <- c(area_cod = "Código da área", area_id = "Sigla da área", area_nome = "Nome da área")

amapa$tipos <- ler("tipos")
attr(amapa$tipos, "rotulos") <- c(tipo_cod = "Código do tipo de material", tipo_id = "Sigla do tipo", tipo_nome = "Tipo de material")

amapa$obras <- ler("obras")
attr(amapa$obras, "rotulos") <- c(obra_id = "Identificador da obra", ano = "Ano de publicação", titulo = "Título", autor = "Autor ou instituição", tipo_cod = "Tipo de material (código)", area_cod = "Área do conhecimento (código)", descricao = "Descrição", link = "Link de acesso", temas = "Temas, separados por ponto e vírgula")
amapa$obras$area <- factor(amapa$obras$area_cod, levels = c(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15), labels = c("Ciências humanas", "Saberes tradicionais", "Ciências biológicas", "Ciências da saúde", "Ciências sociais aplicadas", "Economia e geração de valor", "Segurança, fronteira e violência", "Meio ambiente e clima", "Ciências exatas e tecnológicas", "Ciências agrárias e pesca", "Letras e linguística", "Filosofia", "Educação", "Artes e cultura", "Moda e design"))
amapa$obras$tipo <- factor(amapa$obras$tipo_cod, levels = c(1, 2, 3, 4, 5, 6, 7), labels = c("Artigos e papers", "Teses, dissertações e TCC", "Jornais e sites", "Livros", "Documentos oficiais", "Mapas", "Dados e biodiversidade"))

amapa$obra_temas <- ler("obra_temas")
attr(amapa$obra_temas, "rotulos") <- c(obra_id = "Identificador da obra", tema = "Tema")

amapa$conexoes <- ler("conexoes")
attr(amapa$conexoes, "rotulos") <- c(origem_id = "Obra de origem", destino_id = "Obra de destino", peso = "Número de temas em comum", temas_comuns = "Temas em comum")

amapa$bases <- ler("bases")
attr(amapa$bases, "rotulos") <- c(base_id = "Identificador da base", nome = "Nome da base", descricao = "Descrição", regiao = "Região", tipos = "Tipos de material", link = "Endereço")

amapa$lugares <- ler("lugares")
attr(amapa$lugares, "rotulos") <- c(lugar_id = "Identificador do lugar", nome = "Nome", cat_cod = "Categoria (código)", categoria = "Categoria", latitude = "Latitude aproximada", longitude = "Longitude aproximada", descricao = "Descrição")

amapa$mapas_historicos <- ler("mapas_historicos")
attr(amapa$mapas_historicos, "rotulos") <- c(mapa_id = "Identificador do mapa", periodo = "Século", data_texto = "Data", titulo = "Título", onde_esta = "Onde o original está guardado", area_retratada = "Área retratada", lacuna = "O que falta pesquisar", lat_min = "Latitude mínima", lon_min = "Longitude mínima", lat_max = "Latitude máxima", lon_max = "Longitude máxima")

amapa$lacunas <- ler("lacunas")
attr(amapa$lacunas, "rotulos") <- c(lacuna_id = "Identificador", tema = "Tema pouco pesquisado", descricao = "Descrição", termo_busca = "Termo de busca sugerido")

amapa$possibilidades_mapa <- ler("possibilidades_mapa")
attr(amapa$possibilidades_mapa, "rotulos") <- c(poss_id = "Identificador", lugar_id = "Lugar (identificador)", titulo = "Possibilidade de pesquisa", descricao = "Descrição", termo_busca = "Termo de busca sugerido")

amapa$chuva_macapa <- ler("chuva_macapa")
attr(amapa$chuva_macapa, "rotulos") <- c(mes_num = "Mês (número)", mes = "Mês", chuva_mm_aprox = "Chuva média aproximada (mm)")

amapa$panorama <- ler("panorama")
attr(amapa$panorama, "rotulos") <- c(topico_id = "Sigla do tema", grupo = "Grupo do tema: eco (economia), cie (ciência e ambiente), soc (sociedade e política)", topico = "Tema", situacao = "Situação resumida", ponto_num = "Número do ponto", ponto = "Ponto do panorama", atualizado_em = "Mês da atualização")

amapa$panorama_fontes <- ler("panorama_fontes")
attr(amapa$panorama_fontes, "rotulos") <- c(topico_id = "Sigla do tema", fonte = "Fonte", link = "Link")

amapa$legislacao <- ler("legislacao")
attr(amapa$legislacao, "rotulos") <- c(norma_id = "Identificador", tipo = "Tipo de norma", numero = "Número", data = "Data (AAAA-MM-DD ou ano)", ementa = "Ementa resumida", tema = "Tema", link = "Link do texto")

amapa$indicadores <- ler("indicadores")
attr(amapa$indicadores, "rotulos") <- c(indicador_id = "Identificador do indicador", grupo = "Grupo", valor = "Valor publicado", indicador = "Indicador", detalhe = "Detalhe", fonte = "Fonte oficial", link = "Link da fonte", atualizado = "Data da atualização")

amapa$municipios <- ler("municipios")
attr(amapa$municipios, "rotulos") <- c(municipio_id = "Identificador", municipio = "Município", ano_criacao = "Ano de criação", ato_criacao = "Ato legal de criação", desmembrado_de = "Município de origem", ano_instalacao = "Ano de instalação")

amapa$municipios_decadas <- ler("municipios_decadas")
attr(amapa$municipios_decadas, "rotulos") <- c(decada = "Década (ano inicial)", n_municipios = "Número de municípios", titulo = "Resumo da década", municipios = "Municípios existentes (vazio = igual à década anterior)", criados_na_decada = "Municípios criados na década", fatos = "Fatos da década", fontes = "Links das fontes")

amapa$rede_politica_pessoas <- ler("rede_politica_pessoas")
attr(amapa$rede_politica_pessoas, "rotulos") <- c(pessoa_id = "Identificador", sigla = "Sigla usada nas ligações", nome = "Nome público", nome_completo = "Nome completo", familia = "Família política", parente_sem_cargo = "Parente sem cargo que liga famílias (1 = sim)", cargos = "Cargos e candidaturas", atividade_empresarial_noticiada = "Atividade empresarial noticiada", fontes = "Links das fontes")

amapa$rede_politica_ligacoes <- ler("rede_politica_ligacoes")
attr(amapa$rede_politica_ligacoes, "rotulos") <- c(ligacao_id = "Identificador", origem = "Sigla da pessoa de origem", destino = "Sigla da pessoa de destino", tipo = "Tipo: familia, chapa, apoio, disputa, nomeacao ou relato (parentesco sem fonte pública)", descricao = "Descrição da ligação", ano = "Ano", fonte = "Fonte", link = "Link da fonte")

amapa$temas_pesquisados <- ler("temas_pesquisados")
attr(amapa$temas_pesquisados, "rotulos") <- c(tema_id = "Identificador do tema no OpenAlex", grupo = "Agrupamento", tema = "Tema", trabalhos = "Trabalhos com Amapá no título ou resumo (2000–2026)", termo_busca = "Termo de busca sugerido")

amapa$investimentos <- ler("investimentos")
attr(amapa$investimentos, "rotulos") <- c(investimento_id = "Posição na lista (maior valor anunciado = 1)", empresa = "Empresa ou projeto", setor = "Setor", local = "Onde", valor_anunciado = "Valor anunciado (texto da fonte)", descricao = "Descrição", fontes = "Links das fontes")

amapa$eleitorado_cor_raca <- ler("eleitorado_cor_raca")
attr(amapa$eleitorado_cor_raca, "rotulos") <- c(cor_raca_id = "Código", cor_raca = "Cor ou raça declarada", eleitores = "Número de eleitores", percentual = "Percentual do eleitorado com cor ou raça declarada")

amapa$linha_do_tempo <- ler("linha_do_tempo")
attr(amapa$linha_do_tempo, "rotulos") <- c(evento_id = "Código do fato", ano = "Ano", periodo = "Período", titulo = "Fato", descricao = "Descrição", fontes = "Fontes e links")

amapa$populacao_censos <- ler("populacao_censos")
attr(amapa$populacao_censos, "rotulos") <- c(ano = "Ano", populacao = "População residente", tipo = "Censo ou estimativa do IBGE")

# Exemplos
table(amapa$obras$area)
plot(amapa$municipios_decadas$decada, amapa$municipios_decadas$n_municipios, type = "s", xlab = "Década", ylab = "Municípios")

# Rede política (pacote igraph opcional):
# install.packages("igraph")
# library(igraph)
# g <- graph_from_data_frame(amapa$rede_politica_ligacoes[, c("origem", "destino", "tipo")], vertices = amapa$rede_politica_pessoas[, c("sigla", "nome", "familia")])
# plot(g, vertex.label = V(g)$nome, edge.color = as.integer(factor(E(g)$tipo)))
