// Guest-facing strings for ordering from the table (E5) and the review
// invite (E8), in the 22 languages. Order of each row = KEYS.
export type OrderStringKey =
  | "add" | "viewOrder" | "yourOrder" | "itemNotes" | "orderNotes" | "send" | "total" | "empty" | "close"
  | "pending" | "accepted" | "preparing" | "ready" | "delivered" | "rejected"
  | "error" | "tooSoon" | "unavailable" | "reviewTitle" | "reviewBody" | "reviewCta" | "reviewLater";
const KEYS: OrderStringKey[] = [
  "add", "viewOrder", "yourOrder", "itemNotes", "orderNotes", "send", "total", "empty", "close",
  "pending", "accepted", "preparing", "ready", "delivered", "rejected",
  "error", "tooSoon", "unavailable", "reviewTitle", "reviewBody", "reviewCta", "reviewLater",
];

const STRINGS: Record<string, string[]> = {
  en: ["Add", "View order", "Your order", "Notes (optional)", "Notes for the kitchen", "Send order", "Total", "You haven't added any dishes yet.", "Close",
    "Waiting for the staff to confirm", "Order accepted", "Being prepared", "Ready, on its way to your table", "Served. Enjoy your meal!", "The staff couldn't accept this order. Please ask your waiter.",
    "Couldn't send the order. Please try again.", "Please wait a moment before sending another order.", "Some dishes are no longer available.", "Enjoyed your visit?", "Leave us a review on Google. It helps us a lot!", "Review on Google", "Not now"],
  fr: ["Ajouter", "Voir la commande", "Votre commande", "Remarques (facultatif)", "Remarques pour la cuisine", "Envoyer la commande", "Total", "Vous n'avez encore ajouté aucun plat.", "Fermer",
    "En attente de confirmation par l'équipe", "Commande acceptée", "En préparation", "Prête, elle arrive à votre table", "Servie. Bon appétit !", "L'équipe n'a pas pu accepter cette commande. Adressez-vous à votre serveur.",
    "Impossible d'envoyer la commande. Veuillez réessayer.", "Patientez un instant avant d'envoyer une autre commande.", "Certains plats ne sont plus disponibles.", "Vous avez apprécié votre visite ?", "Laissez-nous un avis sur Google. Cela nous aide beaucoup !", "Donner un avis sur Google", "Pas maintenant"],
  de: ["Hinzufügen", "Bestellung ansehen", "Ihre Bestellung", "Anmerkungen (optional)", "Anmerkungen für die Küche", "Bestellung senden", "Summe", "Sie haben noch keine Gerichte hinzugefügt.", "Schließen",
    "Wartet auf Bestätigung durch das Personal", "Bestellung angenommen", "Wird zubereitet", "Fertig, kommt gleich an Ihren Tisch", "Serviert. Guten Appetit!", "Das Personal konnte diese Bestellung nicht annehmen. Bitte fragen Sie Ihre Bedienung.",
    "Bestellung konnte nicht gesendet werden. Bitte erneut versuchen.", "Bitte warten Sie einen Moment vor der nächsten Bestellung.", "Einige Gerichte sind nicht mehr verfügbar.", "Hat es Ihnen gefallen?", "Hinterlassen Sie uns eine Bewertung bei Google. Das hilft uns sehr!", "Bei Google bewerten", "Nicht jetzt"],
  es: ["Añadir", "Ver pedido", "Tu pedido", "Observaciones (opcional)", "Observaciones para la cocina", "Enviar pedido", "Total", "Aún no has añadido ningún plato.", "Cerrar",
    "Esperando la confirmación del equipo", "Pedido aceptado", "En preparación", "Listo, va de camino a tu mesa", "Servido. ¡Buen provecho!", "El equipo no pudo aceptar este pedido. Pregunta a tu camarero.",
    "No se pudo enviar el pedido. Inténtalo de nuevo.", "Espera un momento antes de enviar otro pedido.", "Algunos platos ya no están disponibles.", "¿Te ha gustado la visita?", "Déjanos una reseña en Google. ¡Nos ayuda mucho!", "Opinar en Google", "Ahora no"],
  ca: ["Afegir", "Veure la comanda", "La teva comanda", "Observacions (opcional)", "Observacions per a la cuina", "Enviar la comanda", "Total", "Encara no has afegit cap plat.", "Tancar",
    "Esperant la confirmació de l'equip", "Comanda acceptada", "En preparació", "A punt, ja arriba a la teva taula", "Servida. Bon profit!", "L'equip no ha pogut acceptar aquesta comanda. Pregunta al cambrer.",
    "No s'ha pogut enviar la comanda. Torna-ho a provar.", "Espera un moment abans d'enviar una altra comanda.", "Alguns plats ja no estan disponibles.", "T'ha agradat la visita?", "Deixa'ns una ressenya a Google. Ens ajuda molt!", "Valorar a Google", "Ara no"],
  it: ["Aggiungi", "Vedi ordine", "Il tuo ordine", "Note (facoltative)", "Note per la cucina", "Invia ordine", "Totale", "Non hai ancora aggiunto piatti.", "Chiudi",
    "In attesa di conferma dello staff", "Ordine accettato", "In preparazione", "Pronto, sta arrivando al tavolo", "Servito. Buon appetito!", "Lo staff non ha potuto accettare l'ordine. Chiedi al cameriere.",
    "Impossibile inviare l'ordine. Riprova.", "Attendi un momento prima di inviare un altro ordine.", "Alcuni piatti non sono più disponibili.", "Ti è piaciuta la visita?", "Lasciaci una recensione su Google. Ci aiuta molto!", "Recensisci su Google", "Non ora"],
  pt: ["Adicionar", "Ver pedido", "O seu pedido", "Observações (opcional)", "Observações para a cozinha", "Enviar pedido", "Total", "Ainda não adicionou pratos.", "Fechar",
    "A aguardar confirmação da equipa", "Pedido aceite", "Em preparação", "Pronto, já vai a caminho da mesa", "Entregue. Bom apetite!", "A equipa não pôde aceitar este pedido. Fale com o empregado.",
    "Não foi possível enviar o pedido. Tente novamente.", "Aguarde um momento antes de enviar outro pedido.", "Alguns pratos já não estão disponíveis.", "Gostou da visita?", "Deixe a sua avaliação no Google. Ajuda-nos muito!", "Avaliar no Google", "Agora não"],
  "pt-BR": ["Adicionar", "Ver pedido", "Seu pedido", "Observações (opcional)", "Observações para a cozinha", "Enviar pedido", "Total", "Você ainda não adicionou pratos.", "Fechar",
    "Aguardando a confirmação da equipe", "Pedido aceito", "Em preparo", "Pronto, já está indo para a mesa", "Entregue. Bom apetite!", "A equipe não pôde aceitar este pedido. Fale com o garçom.",
    "Não foi possível enviar o pedido. Tente novamente.", "Aguarde um momento antes de enviar outro pedido.", "Alguns pratos não estão mais disponíveis.", "Gostou da visita?", "Deixe sua avaliação no Google. Ajuda muito!", "Avaliar no Google", "Agora não"],
  nl: ["Toevoegen", "Bestelling bekijken", "Je bestelling", "Opmerkingen (optioneel)", "Opmerkingen voor de keuken", "Bestelling versturen", "Totaal", "Je hebt nog geen gerechten toegevoegd.", "Sluiten",
    "Wacht op bevestiging van het personeel", "Bestelling geaccepteerd", "Wordt bereid", "Klaar, komt naar je tafel", "Geserveerd. Eet smakelijk!", "Het personeel kon deze bestelling niet accepteren. Vraag het je ober.",
    "Bestelling kon niet worden verstuurd. Probeer het opnieuw.", "Wacht even voordat je nog een bestelling verstuurt.", "Sommige gerechten zijn niet meer beschikbaar.", "Was je bezoek naar wens?", "Laat een review achter op Google. Dat helpt ons enorm!", "Review op Google", "Niet nu"],
  pl: ["Dodaj", "Zobacz zamówienie", "Twoje zamówienie", "Uwagi (opcjonalnie)", "Uwagi dla kuchni", "Wyślij zamówienie", "Razem", "Nie dodano jeszcze żadnych dań.", "Zamknij",
    "Czeka na potwierdzenie obsługi", "Zamówienie przyjęte", "W przygotowaniu", "Gotowe, już niesiemy do stolika", "Podane. Smacznego!", "Obsługa nie mogła przyjąć tego zamówienia. Zapytaj kelnera.",
    "Nie udało się wysłać zamówienia. Spróbuj ponownie.", "Poczekaj chwilę przed wysłaniem kolejnego zamówienia.", "Niektóre dania są już niedostępne.", "Podobała się wizyta?", "Zostaw nam opinię w Google. To dla nas bardzo ważne!", "Oceń w Google", "Nie teraz"],
  sv: ["Lägg till", "Visa beställning", "Din beställning", "Kommentar (valfritt)", "Kommentar till köket", "Skicka beställning", "Totalt", "Du har inte lagt till några rätter än.", "Stäng",
    "Väntar på att personalen bekräftar", "Beställning mottagen", "Tillagas", "Klar, på väg till ditt bord", "Serverad. Smaklig måltid!", "Personalen kunde inte ta emot beställningen. Fråga din servitör.",
    "Kunde inte skicka beställningen. Försök igen.", "Vänta en stund innan du skickar en ny beställning.", "Vissa rätter finns inte längre.", "Gillade du besöket?", "Lämna gärna ett omdöme på Google. Det hjälper oss mycket!", "Recensera på Google", "Inte nu"],
  el: ["Προσθήκη", "Προβολή παραγγελίας", "Η παραγγελία σας", "Σημειώσεις (προαιρετικά)", "Σημειώσεις για την κουζίνα", "Αποστολή παραγγελίας", "Σύνολο", "Δεν έχετε προσθέσει ακόμη πιάτα.", "Κλείσιμο",
    "Αναμένεται επιβεβαίωση από το προσωπικό", "Η παραγγελία έγινε δεκτή", "Ετοιμάζεται", "Έτοιμη, έρχεται στο τραπέζι σας", "Σερβιρίστηκε. Καλή όρεξη!", "Το προσωπικό δεν μπόρεσε να δεχτεί την παραγγελία. Ρωτήστε τον σερβιτόρο.",
    "Η αποστολή απέτυχε. Δοκιμάστε ξανά.", "Περιμένετε λίγο πριν στείλετε άλλη παραγγελία.", "Ορισμένα πιάτα δεν είναι πλέον διαθέσιμα.", "Σας άρεσε η επίσκεψη;", "Αφήστε μας μια κριτική στο Google. Μας βοηθά πολύ!", "Κριτική στο Google", "Όχι τώρα"],
  ru: ["Добавить", "Посмотреть заказ", "Ваш заказ", "Комментарий (необязательно)", "Комментарий для кухни", "Отправить заказ", "Итого", "Вы ещё не добавили блюда.", "Закрыть",
    "Ожидает подтверждения персонала", "Заказ принят", "Готовится", "Готово, уже несём к столу", "Подано. Приятного аппетита!", "Персонал не смог принять этот заказ. Обратитесь к официанту.",
    "Не удалось отправить заказ. Попробуйте ещё раз.", "Подождите немного перед следующим заказом.", "Некоторые блюда больше недоступны.", "Вам понравилось?", "Оставьте отзыв в Google. Это очень нам помогает!", "Отзыв в Google", "Не сейчас"],
  tr: ["Ekle", "Siparişi gör", "Siparişiniz", "Not (isteğe bağlı)", "Mutfak için not", "Siparişi gönder", "Toplam", "Henüz yemek eklemediniz.", "Kapat",
    "Personelin onayı bekleniyor", "Sipariş kabul edildi", "Hazırlanıyor", "Hazır, masanıza geliyor", "Servis edildi. Afiyet olsun!", "Personel bu siparişi kabul edemedi. Lütfen garsona sorun.",
    "Sipariş gönderilemedi. Lütfen tekrar deneyin.", "Yeni bir sipariş göndermeden önce biraz bekleyin.", "Bazı yemekler artık mevcut değil.", "Ziyaretinizi beğendiniz mi?", "Google'da bir yorum bırakın. Bize çok yardımcı olur!", "Google'da değerlendir", "Şimdi değil"],
  ar: ["إضافة", "عرض الطلب", "طلبك", "ملاحظات (اختياري)", "ملاحظات للمطبخ", "إرسال الطلب", "المجموع", "لم تضف أي طبق بعد.", "إغلاق",
    "في انتظار تأكيد الموظفين", "تم قبول الطلب", "قيد التحضير", "جاهز، في الطريق إلى طاولتك", "تم التقديم. بالهناء والشفاء!", "لم يتمكن الموظفون من قبول هذا الطلب. يرجى سؤال النادل.",
    "تعذّر إرسال الطلب. يرجى المحاولة مرة أخرى.", "يرجى الانتظار قليلاً قبل إرسال طلب آخر.", "بعض الأطباق لم تعد متوفرة.", "هل أعجبتك زيارتك؟", "اترك لنا تقييماً على Google، فهذا يساعدنا كثيراً!", "التقييم على Google", "ليس الآن"],
  zh: ["添加", "查看订单", "您的订单", "备注（可选）", "给厨房的备注", "提交订单", "合计", "您还没有添加菜品。", "关闭",
    "等待服务员确认", "订单已接受", "正在准备", "已做好，马上送到您的餐桌", "已上菜，请慢用！", "服务员无法接受此订单，请咨询服务员。",
    "订单发送失败，请重试。", "请稍候再提交新订单。", "部分菜品已售罄。", "满意这次用餐吗？", "请在 Google 上给我们留下评价，这对我们帮助很大！", "在 Google 上评价", "以后再说"],
  ja: ["追加", "注文を見る", "ご注文", "備考（任意）", "キッチンへの備考", "注文を送信", "合計", "まだ料理が追加されていません。", "閉じる",
    "スタッフの確認待ち", "ご注文を承りました", "調理中", "できあがりました。まもなくお席へお持ちします", "お待たせしました。ごゆっくりどうぞ！", "このご注文はお受けできませんでした。スタッフにお尋ねください。",
    "注文を送信できませんでした。もう一度お試しください。", "次のご注文まで少しお待ちください。", "一部の料理は品切れになりました。", "ご来店はいかがでしたか？", "Google でレビューをお願いします。とても励みになります！", "Google でレビュー", "今はしない"],
  ko: ["담기", "주문 보기", "주문 내역", "요청 사항(선택)", "주방 요청 사항", "주문 보내기", "합계", "아직 담은 요리가 없습니다.", "닫기",
    "직원 확인 대기 중", "주문이 접수되었습니다", "준비 중", "준비 완료, 곧 테이블로 가져다 드립니다", "서빙 완료. 맛있게 드세요!", "직원이 이 주문을 받을 수 없습니다. 직원에게 문의하세요.",
    "주문을 보내지 못했습니다. 다시 시도해 주세요.", "잠시 후 다시 주문해 주세요.", "일부 요리는 더 이상 주문할 수 없습니다.", "방문은 만족스러우셨나요?", "Google에 리뷰를 남겨 주세요. 큰 힘이 됩니다!", "Google 리뷰 쓰기", "나중에"],
  hi: ["जोड़ें", "ऑर्डर देखें", "आपका ऑर्डर", "टिप्पणी (वैकल्पिक)", "रसोई के लिए टिप्पणी", "ऑर्डर भेजें", "कुल", "आपने अभी तक कोई व्यंजन नहीं जोड़ा है।", "बंद करें",
    "स्टाफ़ की पुष्टि की प्रतीक्षा", "ऑर्डर स्वीकार हुआ", "तैयार हो रहा है", "तैयार है, आपकी टेबल पर आ रहा है", "परोसा गया। भोजन का आनंद लें!", "स्टाफ़ यह ऑर्डर स्वीकार नहीं कर सका। कृपया वेटर से पूछें।",
    "ऑर्डर भेजा नहीं जा सका। कृपया फिर से प्रयास करें।", "दूसरा ऑर्डर भेजने से पहले थोड़ा रुकें।", "कुछ व्यंजन अब उपलब्ध नहीं हैं।", "क्या आपको यहाँ आना अच्छा लगा?", "Google पर हमें रिव्यू दें। इससे हमें बहुत मदद मिलती है!", "Google पर रिव्यू दें", "अभी नहीं"],
  th: ["เพิ่ม", "ดูรายการสั่ง", "รายการของคุณ", "หมายเหตุ (ไม่บังคับ)", "หมายเหตุถึงครัว", "ส่งรายการ", "รวม", "คุณยังไม่ได้เพิ่มเมนู", "ปิด",
    "รอพนักงานยืนยัน", "รับออเดอร์แล้ว", "กำลังเตรียม", "เสร็จแล้ว กำลังนำไปที่โต๊ะ", "เสิร์ฟแล้ว ขอให้อร่อย!", "พนักงานไม่สามารถรับออเดอร์นี้ได้ โปรดสอบถามพนักงาน",
    "ส่งรายการไม่สำเร็จ โปรดลองอีกครั้ง", "โปรดรอสักครู่ก่อนสั่งเพิ่ม", "บางเมนูหมดแล้ว", "ประทับใจไหม?", "รีวิวให้เราบน Google ช่วยเราได้มาก!", "รีวิวบน Google", "ไว้ทีหลัง"],
  vi: ["Thêm", "Xem đơn", "Đơn của bạn", "Ghi chú (tùy chọn)", "Ghi chú cho bếp", "Gửi đơn", "Tổng", "Bạn chưa thêm món nào.", "Đóng",
    "Đang chờ nhân viên xác nhận", "Đã nhận đơn", "Đang chuẩn bị", "Đã xong, đang mang ra bàn", "Đã phục vụ. Chúc ngon miệng!", "Nhân viên không thể nhận đơn này. Vui lòng hỏi nhân viên phục vụ.",
    "Không gửi được đơn. Vui lòng thử lại.", "Vui lòng chờ một chút trước khi gửi đơn khác.", "Một số món không còn nữa.", "Bạn có hài lòng không?", "Hãy để lại đánh giá trên Google. Điều đó giúp chúng tôi rất nhiều!", "Đánh giá trên Google", "Để sau"],
  sw: ["Ongeza", "Tazama oda", "Oda yako", "Maelezo (si lazima)", "Maelezo kwa jikoni", "Tuma oda", "Jumla", "Bado hujaongeza chakula chochote.", "Funga",
    "Inasubiri uthibitisho wa wahudumu", "Oda imekubaliwa", "Inaandaliwa", "Iko tayari, inakuja mezani kwako", "Imehudumiwa. Karibu chakula!", "Wahudumu hawakuweza kukubali oda hii. Tafadhali muulize mhudumu.",
    "Imeshindwa kutuma oda. Tafadhali jaribu tena.", "Tafadhali subiri kidogo kabla ya kutuma oda nyingine.", "Baadhi ya vyakula havipatikani tena.", "Ulifurahia ziara yako?", "Tuachie maoni kwenye Google. Inatusaidia sana!", "Toa maoni kwenye Google", "Si sasa"],
};

export function orderString(key: OrderStringKey, lang: string): string {
  return (STRINGS[lang] ?? STRINGS.en)[KEYS.indexOf(key)];
}

/** Every row must have one string per key (checked in development). */
export function orderStringsComplete(): boolean {
  return Object.values(STRINGS).every((row) => row.length === KEYS.length);
}
