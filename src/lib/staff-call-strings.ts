// Guest-facing strings for the table buttons (E4), in the 22 languages.
// Order: waiter, bill, sent, already, answered, error, table ("{table}").
export type StaffCallStringKey = "waiter" | "bill" | "sent" | "already" | "answered" | "error" | "table";
const KEYS: StaffCallStringKey[] = ["waiter", "bill", "sent", "already", "answered", "error", "table"];

const STRINGS: Record<string, string[]> = {
  en: ["Call waiter", "Ask for the bill", "The staff has been notified.", "Already requested. Someone is on the way.", "On its way!", "Couldn't send. Please try again.", "Table {table}"],
  fr: ["Appeler un serveur", "Demander l'addition", "L'équipe a été prévenue.", "Déjà demandé. Quelqu'un arrive.", "C'est en route !", "Envoi impossible. Veuillez réessayer.", "Table {table}"],
  de: ["Bedienung rufen", "Rechnung bitte", "Das Personal wurde benachrichtigt.", "Bereits angefragt. Gleich kommt jemand.", "Kommt sofort!", "Senden fehlgeschlagen. Bitte erneut versuchen.", "Tisch {table}"],
  es: ["Llamar al camarero", "Pedir la cuenta", "Hemos avisado al equipo.", "Ya lo has pedido. Alguien va en camino.", "¡Ya vamos!", "No se pudo enviar. Inténtalo de nuevo.", "Mesa {table}"],
  ca: ["Cridar el cambrer", "Demanar el compte", "Hem avisat l'equip.", "Ja ho has demanat. Algú hi va.", "Ja hi anem!", "No s'ha pogut enviar. Torna-ho a provar.", "Taula {table}"],
  it: ["Chiama il cameriere", "Chiedi il conto", "Lo staff è stato avvisato.", "Già richiesto. Arriva qualcuno a breve.", "Arriviamo!", "Invio non riuscito. Riprova.", "Tavolo {table}"],
  pt: ["Chamar empregado", "Pedir a conta", "A equipa foi avisada.", "Já pedido. Alguém vem a caminho.", "Já vamos!", "Não foi possível enviar. Tente novamente.", "Mesa {table}"],
  "pt-BR": ["Chamar garçom", "Pedir a conta", "A equipe foi avisada.", "Já pedido. Alguém está a caminho.", "Já vamos!", "Não foi possível enviar. Tente novamente.", "Mesa {table}"],
  nl: ["Ober roepen", "Rekening vragen", "Het personeel is gewaarschuwd.", "Al gevraagd. Er komt zo iemand.", "Komt eraan!", "Versturen mislukt. Probeer het opnieuw.", "Tafel {table}"],
  pl: ["Zawołaj kelnera", "Poproś o rachunek", "Obsługa została powiadomiona.", "Już poproszono. Ktoś zaraz podejdzie.", "Już idziemy!", "Nie udało się wysłać. Spróbuj ponownie.", "Stolik {table}"],
  sv: ["Kalla på servitör", "Be om notan", "Personalen har meddelats.", "Redan begärt. Någon är på väg.", "Vi kommer!", "Kunde inte skicka. Försök igen.", "Bord {table}"],
  el: ["Κλήση σερβιτόρου", "Τον λογαριασμό", "Το προσωπικό ειδοποιήθηκε.", "Έχει ήδη ζητηθεί. Κάποιος έρχεται.", "Έρχεται!", "Η αποστολή απέτυχε. Δοκιμάστε ξανά.", "Τραπέζι {table}"],
  ru: ["Позвать официанта", "Попросить счёт", "Персонал уведомлён.", "Уже отправлено. К вам скоро подойдут.", "Уже идём!", "Не удалось отправить. Попробуйте ещё раз.", "Стол {table}"],
  tr: ["Garson çağır", "Hesabı iste", "Personele haber verildi.", "Zaten istendi. Birisi geliyor.", "Geliyoruz!", "Gönderilemedi. Lütfen tekrar deneyin.", "Masa {table}"],
  ar: ["استدعاء النادل", "طلب الفاتورة", "تم إبلاغ الموظفين.", "تم الطلب بالفعل. أحدهم في الطريق.", "في الطريق إليك!", "تعذّر الإرسال. يرجى المحاولة مرة أخرى.", "الطاولة {table}"],
  zh: ["呼叫服务员", "结账", "已通知服务员。", "已发送请求，服务员马上就到。", "马上就来！", "发送失败，请重试。", "{table} 号桌"],
  ja: ["スタッフを呼ぶ", "お会計", "スタッフに通知しました。", "リクエスト済みです。まもなく伺います。", "すぐに伺います！", "送信できませんでした。もう一度お試しください。", "テーブル {table}"],
  ko: ["직원 호출", "계산서 요청", "직원에게 알렸습니다.", "이미 요청했습니다. 곧 갑니다.", "곧 갑니다!", "전송하지 못했습니다. 다시 시도해 주세요.", "테이블 {table}"],
  hi: ["वेटर को बुलाएं", "बिल मांगें", "स्टाफ़ को सूचित कर दिया गया है।", "अनुरोध पहले ही भेजा जा चुका है। कोई आ रहा है।", "आ रहे हैं!", "भेजा नहीं जा सका। कृपया फिर से प्रयास करें।", "टेबल {table}"],
  th: ["เรียกพนักงาน", "เช็กบิล", "แจ้งพนักงานแล้ว", "ส่งคำขอแล้ว พนักงานกำลังมา", "กำลังไปค่ะ/ครับ!", "ส่งไม่สำเร็จ โปรดลองอีกครั้ง", "โต๊ะ {table}"],
  vi: ["Gọi phục vụ", "Tính tiền", "Đã báo cho nhân viên.", "Đã gửi yêu cầu. Nhân viên đang đến.", "Đến ngay!", "Không gửi được. Vui lòng thử lại.", "Bàn {table}"],
  sw: ["Mwite mhudumu", "Omba bili", "Wahudumu wamearifiwa.", "Tayari umeomba. Mtu anakuja.", "Tunakuja!", "Imeshindwa kutuma. Tafadhali jaribu tena.", "Meza {table}"],
};

export function staffCallString(key: StaffCallStringKey, lang: string): string {
  return (STRINGS[lang] ?? STRINGS.en)[KEYS.indexOf(key)];
}
