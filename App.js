import { useState, useEffect } from "react";
import { View, Text, StyleSheet, Alert, ScrollView, TextInput, TouchableOpacity, Image, Share } from "react-native";
import { CameraView, Camera } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function App() {
  const [temPermissao, setTemPermissao] = useState(null);
  const [digitalizado, setDigitalizado] = useState(false);
  const [dados, setDados] = useState(null);
  const [descricao, setDescricao] = useState("");

  // Solicitar permissão da câmera
  useEffect(() => {
    const obterPermissaoCamera = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setTemPermissao(status === "granted");

      if (status !== "granted") {
        Alert.alert(
          "Permissão necessária",
          "Você precisa permitir o uso da câmera para escanear o QR Code."
        );
      }
    };

    obterPermissaoCamera();
  }, []);

  // Quando QR Code é lido
  const aoDigitalizarCodigo = ({ data }) => {
    try {
      const objeto = JSON.parse(data);
      setDados(objeto);
      setDigitalizado(true);
    } catch (error) {
      Alert.alert("Erro", "QR Code não contém JSON válido.");
    }
  };

  // Compartilhar dados
  const compartilhar = async () => {
    if (!dados) return;

    const chave = Object.keys(dados)[0];
    const equipamento = dados[chave];

    const mensagem = `
Patrimônio: ${chave}
Nome: ${equipamento.nome}
Serial: ${equipamento.serial}
MAC: ${equipamento.mac}
Local: ${equipamento.local}
Processador: ${equipamento.processador}
Memória: ${equipamento.memoria}
Armazenamento: ${equipamento.armazenamento}
Tipo: ${equipamento.tipo}

Defeito/Necessidade:
${descricao}
`;

    try {
      await Share.share({ message: mensagem });
    } catch (error) {
      Alert.alert("Erro ao compartilhar");
    }
  };

  // Permissão pendente
  if (temPermissao === null) {
    return (
      <View style={styles.center}>
        <Text>Solicitando permissão da câmera...</Text>
      </View>
    );
  }

  // Permissão negada
  if (temPermissao === false) {
    return (
      <View style={styles.center}>
        <Text>Sem acesso à câmera</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!digitalizado ? (
        <View style={styles.cameraContainer}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            onBarcodeScanned={digitalizado ? undefined : aoDigitalizarCodigo}
            barcodeScannerSettings={{
              barcodeTypes: ["qr"],
            }}
          />

          <View style={styles.overlay}>
            <MaterialCommunityIcons name="qrcode-scan" size={80} color="#fff" />
            <Text style={styles.texto}>Aponte a câmera para o QR Code</Text>
          </View>
        </View>
      ) : (
        <ScrollView style={styles.scroll}>
          {Object.entries(dados).map(([patrimonio, info]) => (
            <View key={patrimonio} style={styles.card}>
              <Text style={styles.titulo}>Patrimônio: {patrimonio}</Text>
              <Text>Nome: {info.nome}</Text>
              <Text>Serial: {info.serial}</Text>
              <Text>MAC: {info.mac}</Text>
              <Text>Local: {info.local}</Text>
              <Text>Processador: {info.processador}</Text>
              <Text>Memória: {info.memoria}</Text>
              <Text>Armazenamento: {info.armazenamento}</Text>
              <Text>Tipo: {info.tipo}</Text>
            </View>
          ))}

          <TextInput
            style={styles.input}
            placeholder="Descreva o defeito ou necessidade..."
            multiline
            value={descricao}
            onChangeText={setDescricao}
          />

          <TouchableOpacity style={styles.botao} onPress={compartilhar}>
            <Text style={styles.textoBotao}>Enviar e Compartilhar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoSecundario}
            onPress={() => {
              setDigitalizado(false);
              setDados(null);
              setDescricao("");
            }}
          >
            <Text style={styles.textoBotao}>Digitalizar novamente</Text>
          </TouchableOpacity>

          <Image
            source={require("./assets/tecnico.png")}
            style={styles.imagem}
            resizeMode="contain"
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  cameraContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  overlay: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },

  texto: {
    color: "#fff",
    marginTop: 10,
    fontSize: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  scroll: {
    padding: 20,
  },

  card: {
    backgroundColor: "#f2f2f2",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },

  titulo: {
    fontWeight: "bold",
    marginBottom: 5,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    height: 120,
    marginBottom: 15,
  },

  botao: {
    backgroundColor: "#2196F3",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
  },

  botaoSecundario: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    alignItems: "center",
  },

  textoBotao: {
    color: "#fff",
    fontWeight: "bold",
  },

  imagem: {
    width: "100%",
    height: 200,
  },
});