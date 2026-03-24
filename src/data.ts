import { Operator, Team } from './types';

const team47Names = [
  "EGGER GENNARO",
  "D'ARPINO DAVIDE",
  "BITRITTO FILOMENA",
  "MANGO DOMENICO",
  "OLARU IRYNA",
  "EGOROV VICTORIA",
  "CAPPELLETTI FABRIZIO",
  "SAMB LAMINE BARA",
  "SAWIEJLEW AGNIESZKA",
  "CALARCO FRANCESCO",
  "DI NOI MANILA",
  "CICATIELLO FRANCO",
  "DUMA NICOLA",
  "REGA FRANCESCO",
  "GUGLIOTTA SALVATORE",
  "MANNA PASQUALE",
  "SINGH DILPREET",
  "DI ROSA PASQUALE",
  "CARBONI SERENA",
  "GIORDANO MIGUEL ANTONIO",
  "MOHYEDDINE DALY",
  "MACCHIA ANTONIO",
  "MANDUCI MARIA IMMACOLATA",
  "TOLENTINO ALVIN",
  "MOTOC ANATOLIE",
  "MORARU JEAN MARIUS",
  "KAMDEM EMMANUEL",
  "DIARRA YOUSSOUF",
  "CONATO ALDO",
  "SADORI ANDREA",
  "BATTIATO ALESSIA",
  "ZIZI PAOLO RAIMONDO",
  "MORANDI MANUEL",
  "CHIARELLA FABRIZIO"
];

const team78Names = [
  "EGGER GENNARO",
  "D'ARPINO DAVIDE",
  "EGOROV VICTORIA",
  "BITRITTO FILOMENA",
  "OLARU IRYNA",
  "MANGO DOMENICO",
  "FARHAT MONCEF",
  "CASILLO SALVATORE",
  "DIMITRIOGLO MIHAIL",
  "AHMIDI SOUKAINA",
  "DUMA NICOLA",
  "REGA FRANCESCO",
  "GUGLIOTTA SALVATORE",
  "MANNA PASQUALE",
  "SINGH DILPREET",
  "RIGNANESE MARCO",
  "FIORENTINI DAMIEN",
  "LOSCHI FEDERICO",
  "COSTA MASSIMO",
  "ZOURIRA KHALID",
  "MACCHIA ANTONIO",
  "TOLENTINO ALVIN",
  "MOTOC ANATOLIE",
  "MORARU JEAN MARIUS",
  "KAMDEM EMMANUEL",
  "CONATO ALDO",
  "DIARRA YOUSSOUF",
  "MANDUCI MARIA IMMACOLATA",
  "CATALANO MARCO",
  "VERESHCHAK OLENA",
  "TRIMBOLI MONICA",
  "NOVITCHI DENIS",
  "QUARTO CARMELO",
  "DI MATTIA FRANCESCO PIO",
  "ARDITO FEDERICO"
];

const generateOperators = (): Operator[] => {
  const operators: Operator[] = [];
  
  // TEAM 4-7: 34 operators from image
  team47Names.forEach((name, i) => {
    operators.push({
      id: `47-${i + 1}`,
      name: name,
      team: 'TEAM 4-7',
      squadra: `Squadra ${i % 3 + 1}`
    });
  });
  
  // TEAM 7-8: 35 operators from image
  team78Names.forEach((name, i) => {
    operators.push({
      id: `78-${i + 1}`,
      name: name,
      team: 'TEAM 7-8',
      squadra: `Squadra ${i % 3 + 1}`
    });
  });
  
  return operators;
};

export const INITIAL_OPERATORS = generateOperators();
