// Arrendamentos e áreas do Porto de Paranaguá. Base: PDZ 2022, alterado em out/2024 (tabelas 6, 17 e 20, figura 7).
// Quando a Portos do Paraná publicou contrato posterior ao PDZ, vale o contrato e "antes" guarda quem ocupava a área.
// t: tipo (a = arrendada, p = operação pública, d = prevista para novos arrendamentos). m2: área em m². f: perfil de carga.
window.AREAS = {
  perfis: { geral: ['Carga geral e contêineres', 0xf06cae], vegetal: ['Granéis sólidos vegetais', 0xf26b5e], mineral: ['Granéis sólidos minerais', 0x58a6f2], liquido: ['Granéis líquidos', 0x2747b0], roro: ['Veículos', 0xf5a014], multi: ['Multipropósito', 0x9a3fe0] },
  lista: {
    PAR01: { q: 'Klabin', t: 'a', f: 'geral', c: '002/2020', de: '21/06/2021', ate: '21/06/2046', m2: 27530 },
    PAR02: { q: 'Terminal Público de Fertilizantes', t: 'p', f: 'mineral', m2: 6000 },
    PAR03: { q: 'Área prevista, em frente à sede', t: 'd', f: 'multi', m2: 28280 },
    PAR07: { q: 'Ascensus Portos', t: 'a', f: 'geral', c: '009/1998', de: '19/02/1998', ate: '18/02/2028', m2: 120000, antes: 'Volkswagen' },
    PAR08: { q: 'Pasa', t: 'a', f: 'vegetal', c: '013/1999', de: '08/03/1999', ate: '07/03/2049', m2: 19702 },
    PAR09: { q: 'Q-PAR09', t: 'a', f: 'vegetal', c: '075/2024', m2: 24016, antes: 'Bunge, em contrato de transição' },
    PAR10: { q: 'Pátio Público de Veículos', t: 'p', f: 'roro', m2: 33546 },
    PAR11: { q: 'TCP, Terminal de Contêineres', t: 'a', f: 'geral', c: '020/1998', de: '13/04/1998', ate: '04/10/2048', m2: 487189 },
    PAR12: { q: 'Ascensus', t: 'a', f: 'geral', c: '042/2021', de: '25/08/2021', ate: '24/08/2046', m2: 74149 },
    PAR13: { q: 'Área prevista, junto ao TCP', t: 'd', f: 'geral', m2: 219202 },
    PAR14: { q: 'BTG Pactual Commodities Sertrading', t: 'a', f: 'vegetal', c: '066/2025', m2: 49841, antes: 'Centro Sul e silo público (Silão)' },
    PAR15: { q: 'Cargill Agrícola', t: 'a', f: 'vegetal', c: '071/2025', m2: 38859, antes: 'Cargill, em contrato de transição' },
    PAR20: { q: 'Rocha', t: 'a', f: 'geral', c: '115/2002', de: '16/09/2002', ate: '16/09/2022', m2: 5000, obs: 'O PDZ registra possibilidade de prorrogação; a página de contratos lista aditivos.' },
    PAR25: { q: 'Amaggi & LDC Terminais Portuários', t: 'a', f: 'vegetal', c: '070/2025', m2: 39238, antes: 'Louis Dreyfus (PAR25A) e Interalli (PAR25B)' },
    PAR32: { q: 'Fortepar', t: 'a', f: 'geral', c: '024/2023', m2: 6651, antes: 'Teapar, em contrato de transição' },
    PAR40: { q: 'Coamo', t: 'a', f: 'vegetal', c: '083/2021', m2: 42203, obs: 'Era contrato de transição na data do PDZ.' },
    PAR41: { q: 'Coamo', t: 'a', f: 'vegetal', c: '067/1998', de: '20/10/1998', ate: '19/10/2023', m2: 8725, obs: 'O PDZ registra possibilidade de prorrogação; a página de contratos lista aditivos.' },
    PAR45: { q: 'Fospar', t: 'a', f: 'mineral', c: '016/1998', de: '01/04/1998', ate: '31/03/2048', m2: 84525 },
    PAR50: { q: 'Liquipar', t: 'a', f: 'liquido', c: '091/2023', m2: 85392, antes: 'União Vopak, em parte da área' },
    PAR60: { q: 'Área prevista para líquidos', t: 'd', f: 'liquido', m2: 106526 },
    PAR70: { q: 'Área prevista para líquidos', t: 'd', f: 'liquido', m2: 40343 },
    PAR80: { q: 'Transpetro', t: 'a', f: 'liquido', c: '015/2006', de: '02/12/2005', ate: '01/12/2030', m2: 182841 },
  },
};
