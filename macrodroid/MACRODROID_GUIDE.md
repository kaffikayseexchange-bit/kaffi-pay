# KAFFI PAY — Configuration MacroDroid Complète
# Guide d'automatisation Android pour notifications Waafi

## ══════════════════════════════════════════
## MACRO 1 : Notification Waafi → Backend
## ══════════════════════════════════════════

### TRIGGER (Déclencheur)
- Type       : Notification Received
- Application: com.waafi.app  (ou "Waafi" dans la liste)
- Filtre     : AUCUN (capturer toutes les notifications)
- Options    : ✅ Include ongoing notifications

### VARIABLES MACRODROID À CRÉER
Aller dans : Variables → Add Variable

| Nom            | Type   | Valeur initiale                                    |
|----------------|--------|-----------------------------------------------------|
| notif_text     | String | ""                                                  |
| notif_title    | String | ""                                                  |
| backend_url    | String | https://europe-west1-kaffi-pay.cloudfunctions.net/api/waafiWebhook |
| webhook_secret | String | kaffi-webhook-secret                               |
| response_code  | Int    | 0                                                   |
| response_body  | String | ""                                                  |
| timestamp      | String | ""                                                  |

### ACTIONS (dans l'ordre)

#### Action 1 : Capturer le texte de la notification
- Type   : Set Variable
- Variable: notif_text
- Valeur : {notification_text}    ← variable MacroDroid built-in

#### Action 2 : Capturer le titre
- Type   : Set Variable
- Variable: notif_title
- Valeur : {notification_title}

#### Action 3 : Capturer le timestamp
- Type   : Set Variable
- Variable: timestamp
- Valeur : {time_stamp_iso}   (ou utiliser format ISO 8601)

#### Action 4 : Condition — vérifier que le texte n'est pas vide
- Type       : If Condition
- Condition  : notif_text Length > 5
- Sinon      : Stop Macro

#### Action 5 : HTTP Request (POST vers Firebase Function)
- Type        : HTTP Request
- Method      : POST
- URL         : {backend_url}
- Headers     :
    Content-Type: application/json
    x-webhook-secret: {webhook_secret}
- Body (JSON) :
```json
{
  "notificationText": "{notif_text}",
  "notificationTitle": "{notif_title}",
  "app": "Waafi",
  "receivedAt": "{timestamp}",
  "device": "MacroDroid-Android"
}
```
- Response Variable: response_body
- Response Code Variable: response_code
- Timeout: 15 secondes

#### Action 6 : Condition — vérifier succès
- Type      : If Condition
- Condition : response_code == 200

#### Action 7 (si succès) : Notification locale
- Type    : Notification
- Titre   : ✅ Kaffi Pay
- Message : Paiement traité avec succès
- Icon    : ic_check_circle

#### Action 8 (si échec) : Notification locale
- Type    : Notification (dans le Else)
- Titre   : ⚠️ Kaffi Pay
- Message : Erreur traitement - Code: {response_code}
- Icon    : ic_warning

#### Action 9 (optionnel) : Log local
- Type    : Write to File
- File    : /sdcard/KaffiPay/logs.txt
- Content : {timestamp} | {response_code} | {notif_text}
- Mode    : Append

## ══════════════════════════════════════════
## MACRO 2 : Test de connexion (optionnel)
## ══════════════════════════════════════════

### TRIGGER
- Type : Manual Trigger (bouton dans l'app)

### ACTIONS
1. HTTP GET → https://europe-west1-kaffi-pay.cloudfunctions.net/api/health
2. Toast : "Backend: {response_body}"

## ══════════════════════════════════════════
## EXEMPLES DE NOTIFICATIONS WAAFI CAPTÉES
## ══════════════════════════════════════════

### Format Waafi standard (anglais) :
WAAFI -> Transfer-Id: 75757946, You have Received DJF 4,400 from Fouad Osman Doubad(77211855), Your Balance is: DJF 4,403.06.

### Format Waafi (somali) :
Waxaad heshay 1,000 DJF oo ka timid 77889900 Ref: WA12345

### Format Waafi (court) :
Received DJF 1580 from 77043152. Transfer-Id: 2131212121

## ══════════════════════════════════════════
## PAYLOAD JSON ENVOYÉ AU BACKEND
## ══════════════════════════════════════════

```json
{
  "notificationText": "WAAFI -> Transfer-Id: 75757946, You have Received DJF 4,400 from Fouad Osman Doubad(77211855), Your Balance is: DJF 4,403.06.",
  "notificationTitle": "Waafi",
  "app": "Waafi",
  "receivedAt": "2026-05-29T10:22:58Z",
  "device": "MacroDroid-Android"
}
```

## ══════════════════════════════════════════
## RÉPONSE BACKEND ATTENDUE (succès)
## ══════════════════════════════════════════

```json
{
  "success": true,
  "matched": true,
  "orderId": "402797",
  "matchType": "transferId",
  "amount": 4400,
  "confidence": 0.97
}
```

## ══════════════════════════════════════════
## DÉPANNAGE
## ══════════════════════════════════════════

Problème : HTTP 403
→ Vérifier webhook_secret dans la variable MacroDroid

Problème : HTTP 500
→ Vérifier les logs Firebase : firebase functions:log

Problème : matched = false
→ Vérifier que l'ordre existe en Firestore avec le bon Transfer-ID
→ Vérifier que le statut est "En attente"

Problème : Notification non capturée
→ Vérifier que MacroDroid a la permission "Notification Access"
→ Android Settings → Apps → MacroDroid → Notification Access → Activé
