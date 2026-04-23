import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  ar: {
    translation: {
      nav: {
        home: 'الرئيسية',
        trips: 'الرحلات',
        myBookings: 'حجوزاتي',
        admin: 'لوحة التحكم',
        login: 'تسجيل الدخول',
        logout: 'تسجيل الخروج'
      },
      hero: {
        title: 'استكشف جمال شرم الشيخ',
        subtitle: 'رحلات سفاري، بحرية، وفنادق فاخرة',
        cta: 'اكتشف الرحلات'
      },
      filters: {
        all: 'الكل',
        safari: 'سفاري',
        sea: 'رحلات بحرية',
        hotel: 'فنادق',
        transfer: 'مواصلات'
      },
      home: {
        featuredTrips: 'رحلاتنا المميزة',
        selectTrip: 'اختر رحلتك المفضلة واستمتع بتجربة لا تُنسى',
        noTrips: 'لا توجد رحلات في هذا القسم حالياً'
      },
      booking: {
        bookNowTitle: 'احجز رحلتك الآن',
        fullName: 'الاسم الكامل',
        phoneNumber: 'رقم الهاتف',
        email: 'البريد الإلكتروني',
        tripDate: 'تاريخ الرحلة',
        passengers: 'عدد الأشخاص',
        tripTypeSelect: 'نوع الرحلة',
        goOnly: 'ذهاب فقط',
        backOnly: 'عودة فقط',
        roundTrip: 'ذهاب وعودة',
        total: 'الإجمالي',
        confirm: 'تأكيد الحجز',
        processing: 'جاري الحجز...',
        currency: 'ج.م',
        description: 'وصف الرحلة',
        includes: 'الخدمات المشمولة',
        prices: 'أسعار الرحلة',
        hours: 'ساعات',
        noImage: 'صورة الرحلة',
        notFound: 'الرحلة غير موجودة',
        errorLoading: 'عذراً، لم نتمكن من تحميل بيانات الرحلة',
        nameRequired: 'الاسم مطلوب',
        phoneRequired: 'رقم الهاتف مطلوب',
        dateRequired: 'تاريخ الرحلة مطلوب',
        success: 'تم حجز الرحلة بنجاح! سيتم التواصل معك قريباً',
        error: 'حدث خطأ أثناء الحجز: ',
        enterName: 'أدخل اسمك الكامل',
        phonePlaceholder: 'مثال: 01234567890',
        bookNow: 'احجز الآن',
        name: 'الاسم',
        phone: 'رقم الهاتف',
        date: 'التاريخ',
        tripType: 'نوع الرحلة',
        go: 'ذهاب فقط',
        back: 'عودة فقط',
        round: 'ذهاب وعودة'
      },
      admin: {
        addTrip: 'إضافة رحلة جديدة',
        edit: 'تعديل',
        delete: 'حذف',
        bookings: 'الحجوزات',
        status: 'الحالة',
        confirm: 'تأكيد',
        cancel: 'إلغاء',
        dashboard: 'لوحة التحكم',
        update: 'تحديث',
        active: 'نشط',
        inactive: 'غير نشط',
        image: 'الصورة',
        title: 'العنوان',
        type: 'النوع',
        price: 'السعر',
        actions: 'الإجراءات'
      },
      bookings: {
        title: 'حجوزاتي',
        subtitle: 'أدخل رقم هاتفك لعرض حجوزاتك',
        search: 'بحث',
        phonePlaceholder: 'أدخل رقم الهاتف',
        noBookings: 'لا توجد حجوزات لهذا الرقم',
        found: 'تم العثور على {count} حجز',
        date: 'التاريخ',
        tripType: 'نوع الرحلة',
        passengers: 'عدد الأشخاص',
        total: 'الإجمالي',
        status: 'الحالة',
        pending: 'قيد المراجعة',
        confirmed: 'مؤكد',
        cancelled: 'ملغي',
        go: 'ذهاب فقط',
        back: 'عودة فقط',
        round: 'ذهاب وعودة',
        transfer: 'مواصلات'
      }
    }
  },
  en: {
    translation: {
      nav: {
        home: 'Home',
        trips: 'Trips',
        myBookings: 'My Bookings',
        admin: 'Dashboard',
        login: 'Login',
        logout: 'Logout'
      },
      hero: {
        title: 'Explore the Beauty of Sharm El Sheikh',
        subtitle: 'Safari, Sea Trips & Luxury Hotels',
        cta: 'Discover Trips'
      },
      filters: {
        all: 'All',
        safari: 'Safari',
        sea: 'Sea Trips',
        hotel: 'Hotels',
        transfer: 'Transfers'
      },
      home: {
        featuredTrips: 'Our Featured Trips',
        selectTrip: 'Choose your favorite trip and enjoy an unforgettable experience',
        noTrips: 'No trips available in this section'
      },
      booking: {
        bookNowTitle: 'Book Your Trip Now',
        fullName: 'Full Name',
        phoneNumber: 'Phone Number',
        email: 'Email',
        tripDate: 'Trip Date',
        passengers: 'Number of Passengers',
        tripTypeSelect: 'Trip Type',
        goOnly: 'Go Only',
        backOnly: 'Back Only',
        roundTrip: 'Round Trip',
        total: 'Total',
        confirm: 'Confirm Booking',
        processing: 'Processing...',
        currency: 'EGP',
        description: 'Trip Description',
        includes: 'Included Services',
        prices: 'Trip Prices',
        hours: 'hours',
        noImage: 'Trip Image',
        notFound: 'Trip Not Found',
        errorLoading: 'Sorry, unable to load trip data',
        nameRequired: 'Name is required',
        phoneRequired: 'Phone number is required',
        dateRequired: 'Trip date is required',
        success: 'Trip booked successfully! We will contact you soon',
        error: 'Error while booking: ',
        enterName: 'Enter your full name',
        phonePlaceholder: 'Example: 01234567890',
        bookNow: 'Book Now',
        name: 'Name',
        phone: 'Phone',
        date: 'Date',
        tripType: 'Trip Type',
        go: 'Go Only',
        back: 'Back Only',
        round: 'Round Trip'
      },
      admin: {
        addTrip: 'Add New Trip',
        edit: 'Edit',
        delete: 'Delete',
        bookings: 'Bookings',
        status: 'Status',
        confirm: 'Confirm',
        cancel: 'Cancel',
        dashboard: 'Dashboard',
        update: 'Update',
        active: 'Active',
        inactive: 'Inactive',
        image: 'Image',
        title: 'Title',
        type: 'Type',
        price: 'Price',
        actions: 'Actions'
      },
      bookings: {
        title: 'My Bookings',
        subtitle: 'Enter your phone number to view your bookings',
        search: 'Search',
        phonePlaceholder: 'Enter phone number',
        noBookings: 'No bookings found for this number',
        found: 'Found {count} booking(s)',
        date: 'Date',
        tripType: 'Trip Type',
        passengers: 'Passengers',
        total: 'Total',
        status: 'Status',
        pending: 'Pending',
        confirmed: 'Confirmed',
        cancelled: 'Cancelled',
        go: 'Go Only',
        back: 'Back Only',
        round: 'Round Trip',
        transfer: 'Transfer'
      }
    }
  },
  it: {
    translation: {
      nav: {
        home: 'Home',
        trips: 'Viaggi',
        myBookings: 'Mie Prenotazioni',
        admin: 'Dashboard',
        login: 'Accedi',
        logout: 'Esci'
      },
      hero: {
        title: 'Esplora la Bellezza di Sharm El Sheikh',
        subtitle: 'Safari, Gite in Mare & Hotel di Lusso',
        cta: 'Scopri Viaggi'
      },
      filters: {
        all: 'Tutti',
        safari: 'Safari',
        sea: 'Gite in Mare',
        hotel: 'Hotel',
        transfer: 'Trasferimenti'
      },
      home: {
        featuredTrips: 'I Nostri Viaggi In Evidenza',
        selectTrip: 'Scegli il tuo viaggio preferito e goditi un\'esperienza indimenticabile',
        noTrips: 'Nessun viaggio disponibile in questa sezione'
      },
      booking: {
        bookNowTitle: 'Prenota Il Tuo Viaggio Ora',
        fullName: 'Nome Completo',
        phoneNumber: 'Numero di Telefono',
        email: 'Email',
        tripDate: 'Data del Viaggio',
        passengers: 'Numero di Passeggeri',
        tripTypeSelect: 'Tipo di Viaggio',
        goOnly: 'Solo Andata',
        backOnly: 'Solo Ritorno',
        roundTrip: 'Andata e Ritorno',
        total: 'Totale',
        confirm: 'Conferma Prenotazione',
        processing: 'Elaborazione...',
        currency: 'EGP',
        description: 'Descrizione del Viaggio',
        includes: 'Servizi Inclusi',
        prices: 'Prezzi del Viaggio',
        hours: 'ore',
        noImage: 'Immagine del Viaggio',
        notFound: 'Viaggio Non Trovato',
        errorLoading: 'Spiacenti, impossibile caricare i dati del viaggio',
        nameRequired: 'Il nome è richiesto',
        phoneRequired: 'Il numero di telefono è richiesto',
        dateRequired: 'La data del viaggio è richiesta',
        success: 'Viaggio prenotato con successo! Ti contatteremo presto',
        error: 'Errore durante la prenotazione: ',
        enterName: 'Inserisci il tuo nome completo',
        phonePlaceholder: 'Esempio: 01234567890',
        bookNow: 'Prenota Ora',
        name: 'Nome',
        phone: 'Telefono',
        date: 'Data',
        tripType: 'Tipo di Viaggio',
        go: 'Solo Andata',
        back: 'Solo Ritorno',
        round: 'Andata e Ritorno'
      },
      admin: {
        addTrip: 'Aggiungi Viaggio',
        edit: 'Modifica',
        delete: 'Elimina',
        bookings: 'Prenotazioni',
        status: 'Stato',
        confirm: 'Conferma',
        cancel: 'Cancella',
        dashboard: 'Dashboard',
        update: 'Aggiorna',
        active: 'Attivo',
        inactive: 'Inattivo',
        image: 'Immagine',
        title: 'Titolo',
        type: 'Tipo',
        price: 'Prezzo',
        actions: 'Azioni'
      },
      bookings: {
        title: 'Mie Prenotazioni',
        subtitle: 'Inserisci il tuo numero di telefono per visualizzare le tue prenotazioni',
        search: 'Cerca',
        phonePlaceholder: 'Inserisci numero di telefono',
        noBookings: 'Nessuna prenotazione trovata per questo numero',
        found: 'Trovate {count} prenotazione(i)',
        date: 'Data',
        tripType: 'Tipo di Viaggio',
        passengers: 'Passeggeri',
        total: 'Totale',
        status: 'Stato',
        pending: 'In Attesa',
        confirmed: 'Confermato',
        cancelled: 'Cancellato',
        go: 'Solo Andata',
        back: 'Solo Ritorno',
        round: 'Andata e Ritorno',
        transfer: 'Trasferimento'
      }
    }
  },
  he: {
    translation: {
      nav: {
        home: 'בית',
        trips: 'טיולים',
        myBookings: 'ההזמנות שלי',
        admin: 'לוח בקרה',
        login: 'התחברות',
        logout: 'התנתקות'
      },
      hero: {
        title: 'גלו את היופי של שארם א-שייח',
        subtitle: 'ספארי, טיולי ים ומלונות יוקרה',
        cta: 'גלו טיולים'
      },
      filters: {
        all: 'הכל',
        safari: 'ספארי',
        sea: 'טיולי ים',
        hotel: 'מלונות',
        transfer: 'הסעות'
      },
      home: {
        featuredTrips: 'הטיולים המומלצים שלנו',
        selectTrip: 'בחר את הטיול המועדף עליך ותהנה מחוויה בלתי נשכחת',
        noTrips: 'אין טיולים זמינים בקטגוריה זו'
      },
      booking: {
        bookNowTitle: 'הזמן את הטיול שלך עכשיו',
        fullName: 'שם מלא',
        phoneNumber: 'מספר טלפון',
        email: 'אימייל',
        tripDate: 'תאריך הטיול',
        passengers: 'מספר נוסעים',
        tripTypeSelect: 'סוג הטיול',
        goOnly: 'הלוך בלבד',
        backOnly: 'חזור בלבד',
        roundTrip: 'הלוך וחזור',
        total: 'סה"כ',
        confirm: 'אשר הזמנה',
        processing: 'מעבד...',
        currency: '₪',
        description: 'תיאור הטיול',
        includes: 'שירותים כלולים',
        prices: 'מחירי הטיול',
        hours: 'שעות',
        noImage: 'תמונת הטיול',
        notFound: 'הטיול לא נמצא',
        errorLoading: 'סליחה, לא ניתן לטעון את נתוני הטיול',
        nameRequired: 'שם נדרש',
        phoneRequired: 'מספר טלפון נדרש',
        dateRequired: 'תאריך הטיול נדרש',
        success: 'הטיול הוזמן בהצלחה! ניצור איתך קשר בקרוב',
        error: 'שגיאה בהזמנה: ',
        enterName: 'הכנס את שמך המלא',
        phonePlaceholder: 'דוגמה: 01234567890',
        bookNow: 'הזמן עכשיו',
        name: 'שם',
        phone: 'טלפון',
        date: 'תאריך',
        tripType: 'סוג טיול',
        go: 'הלוך בלבד',
        back: 'חזור בלבד',
        round: 'הלוך וחזור'
      },
      admin: {
        addTrip: 'הוסף טיול חדש',
        edit: 'ערוך',
        delete: 'מחק',
        bookings: 'הזמנות',
        status: 'סטטוס',
        confirm: 'אשר',
        cancel: 'בטל',
        dashboard: 'לוח בקרה',
        update: 'עדכן',
        active: 'פעיל',
        inactive: 'לא פעיל',
        image: 'תמונה',
        title: 'כותרת',
        type: 'סוג',
        price: 'מחיר',
        actions: 'פעולות'
      },
      bookings: {
        title: 'ההזמנות שלי',
        subtitle: 'הכנס את מספר הטלפון שלך כדי לצפות בהזמנות שלך',
        search: 'חיפוש',
        phonePlaceholder: 'הכנס מספר טלפון',
        noBookings: 'לא נמצאו הזמנות עבור מספר זה',
        found: 'נמצאו {count} הזמנות',
        date: 'תאריך',
        tripType: 'סוג טיול',
        passengers: 'נוסעים',
        total: 'סה"כ',
        status: 'סטטוס',
        pending: 'ממתין',
        confirmed: 'מאושר',
        cancelled: 'מבוטל',
        go: 'הלוך בלבד',
        back: 'חזור בלבד',
        round: 'הלוך וחזור',
        transfer: 'הסעה'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    detection: {
      order: ['localStorage', 'cookie', 'navigator'],
      caches: ['localStorage']
    },
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
