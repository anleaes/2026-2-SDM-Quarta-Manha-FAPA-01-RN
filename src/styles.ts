import { StyleSheet } from 'react-native';

// Cores do VetApp: as mesmas do site (arquivo_com_estilos.css).
export const colors = {
  paper: '#F7F6F1',
  card: '#FFFFFF',
  text: '#1D1F24',
  textSoft: '#5A5D66',
  line: '#D9D7CE',
  lineStrong: '#B9B6AA',
  blue: '#2340A8',
  blueDark: '#172C78',
  yellow: '#F4D35E',
  yellowBorder: '#8A6D00',
  red: '#B3261E',
};

// Estilos comuns: toda tela usa estes estilos em vez de criar os seus.
export const styles = StyleSheet.create({
  // Tela
  container: {
    flex: 1,
    backgroundColor: colors.paper,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  empty: {
    textAlign: 'center',
    color: colors.textSoft,
    marginTop: 24,
  },

  // Cartão: no celular cada registro da tabela do site vira um cartão
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderTopWidth: 4,
    borderTopColor: colors.blue,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  cardText: {
    fontSize: 14,
    color: colors.textSoft,
    marginTop: 4,
  },

  // Etiqueta amarela (lote, receita, certificado, arquivo)
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.yellow,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.yellowBorder,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 8,
  },
  tagText: {
    fontSize: 12,
    color: colors.text,
  },

  // Botões
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  button: {
    backgroundColor: colors.blue,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  buttonDanger: {
    backgroundColor: colors.red,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: colors.blue,
    borderRadius: 28,
    padding: 14,
    elevation: 4,
  },

  // Formulário
  label: {
    fontWeight: '600',
    color: colors.text,
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.lineStrong,
    borderRadius: 8,
    padding: 10,
    backgroundColor: colors.card,
  },
  error: {
    color: colors.red,
    marginTop: 12,
  },
});
