# 🎥 AgoraStream — Streaming ao Vivo com Agora.io

Aplicação de **streaming ao vivo** (um broadcaster → múltiplos espectadores) construída com Agora.io Web SDK v4, Node.js e HTML/CSS/JS puro.

---

## 📁 Estrutura

```
agora-stream/
├── backend/
│   ├── server.js          ← API Express (tokens + gerenciamento de lives)
│   ├── package.json
│   └── .env.example       ← Copiar para .env e preencher
└── frontend/
    ├── index.html         ← Página do BROADCASTER (transmissor)
    └── viewer.html        ← Página do ESPECTADOR
```

---

## 🚀 Configuração

### 1. Criar projeto no Agora

1. Acesse [console.agora.io](https://console.agora.io)
2. Crie um projeto → anote o **App ID** e **App Certificate**
3. Certifique-se de que o modo do projeto é **"APP ID + Token"** (para produção)

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edite o .env com seu App ID e App Certificate
npm install
npm start
# Servidor rodará em http://localhost:3000
```

### 3. Frontend

Abra os arquivos HTML com um servidor local (necessário por restrições de CORS):

```bash
# Opção A: VS Code Live Server (extensão)
# Opção B: npx serve
cd frontend
npx serve .

# Opção C: Python
python3 -m http.server 5500
```

Acesse:
- **Broadcaster:** `http://localhost:5500/index.html`
- **Espectador:**  `http://localhost:5500/viewer.html`

---

## 🎬 Como usar

### Broadcaster (transmissor)
1. Abra `index.html`
2. Digite seu nome e o nome do canal
3. Clique em "Ativar câmera" para pré-visualizar
4. Clique em "🔴 Ir ao Vivo"
5. Compartilhe o link gerado com os espectadores

### Espectador
1. Abra `viewer.html`
2. Digite o nome do canal (ou clique na live listada)
3. Clique em "▶ Assistir ao vivo"

---

## 🔌 API do Backend

| Endpoint | Método | Descrição |
|---|---|---|
| `/health` | GET | Status do servidor |
| `/app-id` | GET | Retorna o App ID configurado |
| `/token` | GET | Gera token RTC |
| `/streams` | GET | Lista lives ativas |
| `/streams/start` | POST | Registra início de live |
| `/streams/stop` | POST | Encerra live |
| `/streams/viewers` | POST | Atualiza contagem de espectadores |

### Parâmetros de `/token`
```
GET /token?channel=minha-live&role=host&uid=12345
GET /token?channel=minha-live&role=audience&uid=67890
```

---

## ✨ Funcionalidades

### Broadcaster
- [x] Câmera e microfone ao vivo
- [x] Compartilhamento de tela
- [x] Troca de qualidade de vídeo (480p / 720p / 1080p)
- [x] Mute de áudio e vídeo
- [x] Contador de espectadores em tempo real
- [x] Duração da live
- [x] Link direto para espectadores
- [x] Encerrar transmissão

### Espectador
- [x] Lista de lives ativas (auto-atualiza)
- [x] Controle de volume
- [x] Mute local
- [x] Tela cheia
- [x] Link direto via URL (`?channel=nome`)
- [x] Sair da live

---

## 🔧 Variáveis de Ambiente

```env
AGORA_APP_ID=xxxxxxxxxxxxxxxxxxxx
AGORA_APP_CERTIFICATE=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
PORT=3000
FRONTEND_URL=http://localhost:5500
```

---

## 📦 Dependências

### Backend
- `express` — servidor HTTP
- `agora-access-token` — geração de tokens RTC
- `cors` — Cross-Origin Resource Sharing
- `dotenv` — variáveis de ambiente

### Frontend
- [Agora Web SDK v4](https://docs.agora.io/en/sdks?platform=web) — carregado via CDN

---

## 🏗️ Para produção

1. **Banco de dados**: substituir o `Map` de lives em memória por Redis ou PostgreSQL
2. **HTTPS**: obrigatório para acesso à câmera e microfone
3. **CORS**: restringir `FRONTEND_URL` ao domínio real
4. **Token expiry**: renovar token antes de expirar (1h padrão)
5. **CDN**: usar Agora Cloud Recording para gravar e distribuir lives

---

## 📄 Licença

MIT
