"use client";
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Calendar, Check, ChevronRight, Clock, Dumbbell, Facebook, Heart, Instagram, Mail, MapPin, Menu, MessageCircle, Phone, Shield, Star, TrendingUp, Users, Utensils, X, Youtube, Zap } from 'lucide-react';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';

type Language = 'am' | 'en' | 'ti' | 'om';

const translations: Record<Language, {
  nav: {
    about: string;
    classes: string;
    trainers: string;
    pricing: string;
    schedule: string;
    testimonials: string;
    contact: string;
    signIn: string;
  };
  hero: {
    badge: string;
    welcome: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    stat1: string;
    stat2: string;
    stat3: string;
  };
  sections: {
    aboutTitle: string;
    classesTitle: string;
    pricingTitle: string;
    scheduleTitle: string;
    testimonialsTitle: string;
    contactTitle: string;
    featuresTitle: string;
    galleryTitle: string;
  };
  footer: {
    blog: string;
    privacy: string;
    terms: string;
    rights: string;
    subscribe: string;
    emailPlaceholder: string;
    subscribeButton: string;
  };
  contact: {
    namePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    sendButton: string;
    phoneLabel: string;
    emailLabel: string;
    addressLabel: string;
    hoursLabel: string;
    hoursValue: string;
  };
}> = {
  am: {
    nav: {
      about: 'ስለ እኛ',
      classes: 'ክፍሎች',
      trainers: 'አሰልጣኞች',
      pricing: 'ዋጋ',
      schedule: 'መርሀ ግብር',
      testimonials: 'ማስረጃዎች',
      contact: 'አግኙን',
      signIn: 'ግባ'
    },
    hero: {
      badge: 'ሕይወትህን ቀይር',
      welcome: 'እንኳን ደህና መጣህ ወደ',
      subtitle: 'ትጋት ከኃይል የሚገናኝበት ቦታ ነን። ከባለሙያ አሰልጣኞች እና ከዘመናዊ መሳሪያዎች ጋር የለውጥ ጉዞህን ጀምር።',
      ctaPrimary: 'ጉዞህን ዛሬ ጀምር',
      ctaSecondary: 'ጉብኝት መዝግብ',
      stat1: 'የጂም መግቢያ',
      stat2: 'ባለሙያ አሰልጣኞች',
      stat3: 'መረካት'
    },
    sections: {
      aboutTitle: 'ታሪካችን እና ፍልስፍናችን',
      classesTitle: 'ክፍሎች እና ፕሮግራሞች',
      pricingTitle: 'የአባልነት እቅዶች',
      scheduleTitle: 'የሳምንታዊ የክፍል መርሀ ግብር',
      testimonialsTitle: 'አባላቶቻችን የሚሉት',
      contactTitle: 'አግኙን',
      featuresTitle: 'የሚለየን',
      galleryTitle: 'የጂም ፎቶዎች'
    },
    footer: {
      blog: 'ብሎግ',
      privacy: 'የግላዊነት ፖሊሲ',
      terms: 'ውሎች እና ሁኔታዎች',
      rights: '© 2024 ሃቢብ በላይ ጂም ሃውስ። መብቶች ሁሉ በተጠበቁ ናቸው።',
      subscribe: 'ለዜና ይመዝገቡ',
      emailPlaceholder: 'ኢሜይልዎን ያስገቡ',
      subscribeButton: 'ይመዝገቡ'
    },
    contact: {
      namePlaceholder: 'ስምዎ',
      emailPlaceholder: 'ኢሜልዎ',
      messagePlaceholder: 'መልዕክትዎ',
      sendButton: 'መልዕክት ላክ',
      phoneLabel: 'ስልክ',
      emailLabel: 'ኢሜይል',
      addressLabel: 'አድራሻ',
      hoursLabel: 'ስራ ሰዓት',
      hoursValue: '24/7'
    }
  },
  en: {
    nav: {
      about: 'About',
      classes: 'Classes',
      trainers: 'Trainers',
      pricing: 'Pricing',
      schedule: 'Schedule',
      testimonials: 'Testimonials',
      contact: 'Contact',
      signIn: 'Sign In'
    },
    hero: {
      badge: 'Transform Your Life',
      welcome: 'Welcome to',
      subtitle: 'Where dedication meets strength. Begin your transformation journey with expert trainers and state-of-the-art facilities.',
      ctaPrimary: 'Start Your Journey Today',
      ctaSecondary: 'Book a Tour',
      stat1: 'Gym Access',
      stat2: 'Expert Trainers',
      stat3: 'Satisfaction'
    },
    sections: {
      aboutTitle: 'Our Story & Philosophy',
      classesTitle: 'Classes & Programs',
      pricingTitle: 'Membership Tiers',
      scheduleTitle: 'Weekly Class Timetable',
      testimonialsTitle: 'What Our Members Say',
      contactTitle: 'Get In Touch',
      featuresTitle: 'What Sets Us Apart',
      galleryTitle: 'Gym Gallery'
    },
    footer: {
      blog: 'Blog',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      rights: '© 2024 Habib Belay Gym House. All rights reserved.',
      subscribe: 'Subscribe for Updates',
      emailPlaceholder: 'Enter your email',
      subscribeButton: 'Subscribe'
    },
    contact: {
      namePlaceholder: 'Your Name',
      emailPlaceholder: 'Your Email',
      messagePlaceholder: 'Your Message',
      sendButton: 'Send Message',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      addressLabel: 'Address',
      hoursLabel: 'Working Hours',
      hoursValue: '24/7'
    }
  },
  ti: {
    nav: {
      about: 'ብስታሕ ዝኾነና',
      classes: 'ክፍሊታት',
      trainers: 'መምህራን',
      pricing: 'ዋጋ',
      schedule: 'መደበኛ መርሓ ግብሪ',
      testimonials: 'ምስክርነታት',
      contact: 'ይኣክቱና',
      signIn: 'ኣእቱ'
    },
    hero: {
      badge: 'ሕይወትካ ቀይር',
      welcome: 'እንቋዕ ብደሓን መፃእካ ናብ',
      subtitle: 'ኣብዚ ቦታ ትጉህነት ከም መወዳእታ ጎቦ ይገብር። ብመምህራን ባለሙያንና ብመሳርሒ ዘመናዊ መሳርሕታት ጉዞ ለውጥካ ጀምር።',
      ctaPrimary: 'ጉዞካ ሎሚ ጀምር',
      ctaSecondary: 'ጉብኣት ኣዘግብ',
      stat1: 'መእተዊ ጂም',
      stat2: 'መምህራን ባለሙያ',
      stat3: 'ሕራይ'
    },
    sections: {
      aboutTitle: 'ታሪኻናን ፍልስፍናናን',
      classesTitle: 'ክፍሊታትን ፕሮግራማትን',
      pricingTitle: 'ደረጃታት ኣባልነት',
      scheduleTitle: 'ሳምንታዊ መርሓ ግብሪ ክፍሊታት',
      testimonialsTitle: 'ዝበለ ኣባላትና',
      contactTitle: 'ይኣክቱና',
      featuresTitle: 'ዘገልግለና',
      galleryTitle: 'ፎቶ ጂም'
    },
    footer: {
      blog: 'ብሎግ',
      privacy: 'ፖሊሲ ግልጋሎት',
      terms: 'መንገዲ ኣገልግሎት',
      rights: '© 2024 ሃቢብ በላይ ጂም ሃውስ። መሰል ተረኺቡ ኣሎ።',
      subscribe: 'ለለውጢ ይመዝገቡ',
      emailPlaceholder: 'ኢሜይልካ ኣእቱ',
      subscribeButton: 'ይመዝገቡ'
    },
    contact: {
      namePlaceholder: 'ስምካ',
      emailPlaceholder: 'ኢሜይልካ',
      messagePlaceholder: 'መልእኽቲካ',
      sendButton: 'መልእኽቲ ልኡኽ',
      phoneLabel: 'ተሌፎን',
      emailLabel: 'ኢሜይል',
      addressLabel: 'ኣድራሻ',
      hoursLabel: 'ሰዓት ስራሕ',
      hoursValue: '24/7'
    }
  },
  om: {
    nav: {
      about: 'Waaee Keenya',
      classes: 'Kutaan Leenjii',
      trainers: 'Leenjistoota',
      pricing: 'Gatii',
      schedule: 'Sagantaa',
      testimonials: 'Ragaan Miseensota',
      contact: 'Nu Quunnamaa',
      signIn: 'Seeni'
    },
    hero: {
      badge: 'Jireenya Kee Jijjiiri',
      welcome: 'Baga gara',
      subtitle: 'Bakki kun iddoo jabaachuunii fi humni walitti dhufan. Leenjistoota ogeeyyii fi meeshaalee ammayyaa wajjin imala jijjiiramaa kee jalqabi.',
      ctaPrimary: 'Imala Kee Harʼa Jalqabi',
      ctaSecondary: 'Daawwitii Itti Beeksisi',
      stat1: 'Daangaa Gymii',
      stat2: 'Leenjistoota Ogeeyyii',
      stat3: 'Gammachuu'
    },
    sections: {
      aboutTitle: 'Seenaa Keenya fi Iddoo Kaayyoo',
      classesTitle: 'Kutaa Leenjii fi Sagantaawwan',
      pricingTitle: 'Sadarkaa Miseensummaa',
      scheduleTitle: 'Sagantaa Torbaani',
      testimonialsTitle: 'Maaltu Miseensota Keenya Irraa Dhagahame',
      contactTitle: 'Nu Quunnamaa',
      featuresTitle: 'Waan Nu Addaan Baasu',
      galleryTitle: 'Galerii Gymii'
    },
    footer: {
      blog: 'Blog',
      privacy: 'Heera Dhuunfaa',
      terms: 'Kewwata fi Haala Hojii',
      rights: '© 2024 Habib Belay Gym House. Mirga hundumtuu tikfamatteera.',
      subscribe: 'Odeeffannoo Irratti Galmaaʼi',
      emailPlaceholder: 'Email kee galchi',
      subscribeButton: 'Galmaaʼi'
    },
    contact: {
      namePlaceholder: 'Maqaa Keetii',
      emailPlaceholder: 'Email Keetii',
      messagePlaceholder: 'Ergaa Keetii',
      sendButton: 'Ergaa Ergi',
      phoneLabel: 'Bilbila',
      emailLabel: 'Email',
      addressLabel: 'Teessoo',
      hoursLabel: 'Yeroo Hojii',
      hoursValue: '24/7'
    }
  },
};

// WhatsApp API configuration
const WHATSAPP_NUMBER = "251911234567";
const GYM_EMAIL = "habibbelaygymhouse@gmail.com";
const GYM_ADDRESS = "ደሴ፣ አማራ፣ ኢትዮጵያ";
const GYM_PHONE = "+251 911 234 567";

// Gallery images - using public URLs or local images
const galleryImages = [
  '/gallery1.jpg',
  '/gallery2.jpg',
  '/gallery3.jpg',
  '/gallery4.jpg',
  '/gallery5.jpg'
];

const services = [
  {
    icon: <Dumbbell className="h-8 w-8 text-teal-500" />,
    title: 'የግል ስልጠና',
    description: 'የተግባርህን የአካል ብቃት አላማ ለማሳካት በባለሙያ አሰልጣኞች የሚመራ የአንድ ለአንድ ስልጠና.'
  },
  {
    icon: <Clock className="h-8 w-8 text-teal-500" />,
    title: 'የቡድን ክፍሎች',
    description: 'የሂኢቲ፣ ዮጋ እና ዙምባ ያሉ ከፍተኛ ኃይል ያላቸው ክፍሎች ከማህበረሰብ ጋር ተነሳሽ እንድትቆይ የሚረዱህ.'
  },
  {
    icon: <Utensils className="h-8 w-8 text-teal-500" />,
    title: 'የምግብ እቅዶች',
    description: 'ከተማረኩ ምግብ ባለሙያዎች ጋር እንዲመሳሰሉ ወደ ስልጠናህ የሚገባ ለፍላጎቶችህ የተስተካከሉ የምግብ እቅዶች.'
  },
  {
    icon: <Award className="h-8 w-8 text-teal-500" />,
    title: 'የውድድር ዝግጅት',
    description: 'ለቦዲ ቢልዲንግ ወይም ለፓወር ሊፍቲንግ ውድድሮች የሚዘጋጁ አትሌቶች የተዘጋጀላቸው ልዩ ፕሮግራሞች.'
  }
];

const features = [
  {
    icon: <Zap className="h-6 w-6" />,
    title: '24/7 መግቢያ',
    description: 'በማንኛውም ሰዓት መምጣት ትችላለህ'
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: 'ንፁህ አካባቢ',
    description: 'የማይታወቅ እና የተበረታተነ ማሰልጠኛ'
  },
  {
    icon: <Heart className="h-6 w-6" />,
    title: 'የአየር ማቀዝቀዣ',
    description: 'ለማሰልጠኛ ተስማሚ የሙቀት መጠን'
  },
  {
    icon: <TrendingUp className="h-6 w-6" />,
    title: 'ዘመናዊ መሣሪያዎች',
    description: 'የመጨረሻ ቴክኖሎጂ የጂም መሳሪያዎች'
  }
];

const trainers = [
  {
    name: 'Alex Johnson',
    specialty: 'Strength & Conditioning',
    image: '/trainer1.jpg',
    experience: '8 ዓመት',
    quote: 'አካል ብቃት ስለ ኃይል ብቻ ሳይሆን ስለ ደስታ ነው።'
  },
  {
    name: 'Maria Rodriguez',
    specialty: 'Yoga & Flexibility',
    image: '/trainer2.jpg',
    experience: '6 ዓመት',
    quote: 'የጤናማ አእምሮ በጤናማ አካል ውስጥ ይኖራል።'
  },
  {
    name: 'David Lee',
    specialty: 'Cardio & Endurance',
    image: '/trainer3.jpg',
    experience: '10 ዓመት',
    quote: 'በእያንዳንዱ ትግል ውስጥ የመሸነፍ እድል አለ።'
  },
];

const testimonials = [
  {
    quote: 'Since joining this gym, I have seen incredible results. The trainers are knowledgeable and the atmosphere is fantastic!',
    name: 'Nati',
    title: 'Body Builder',
    rating: 5,
    date: '3 ወር በፊት'
  },
  {
    quote: 'The group classes are a game-changer! I never thought working out could be so much fun. Highly recommend.',
    name: 'Anwar',
    title: 'Fitness Enthusiast',
    rating: 5,
    date: '2 ወር በፊት'
  },
  {
    quote: 'The nutrition advice has been invaluable. It helped me not only lose weight but also feel more energetic throughout the day.',
    name: 'Abiti',
    title: 'Weight Loss Journey',
    rating: 5,
    date: '1 ወር በፊት'
  }
];

const pricingTiers = [
  {
    title: 'መሰረታዊ',
    price: '500',
    period: '/ ወር',
    features: ['ወደ ጂም መግቢያ (6AM-10PM)', 'የልብስ መቀመጫ ክፍል', 'መሰረታዊ መሳሪያዎች መጠቀም', 'የነፃ የውሃ አቅርቦት'],
    cta: 'አሁን ተቀላቀል',
    color: 'from-gray-700 to-gray-800',
    popular: false
  },
  {
    title: 'መደበኛ',
    price: '1,200',
    period: '/ ወር',
    features: ['24/7 ሙሉ የጂም መግቢያ', 'ሁሉም የቡድን ክፍሎች', '2 የግል ስልጠና ክፍሎች', 'የነፃ ምግብ እቅድ ምክር', 'የልብስ መቀመጫ ክፍል'],
    cta: 'ጀምር',
    color: 'from-teal-500 to-teal-600',
    popular: true
  },
  {
    title: 'ፕሪሚየም',
    price: '2,500',
    period: '/ ወር',
    features: ['24/7 የጂም መግቢያ', 'ሁሉም የቡድን ክፍሎች', '8 የግል ስልጠና ክፍሎች', 'የተግባራዊ የምግብ እቅድ', 'የፕሪዮሪቲ የመቀመጫ ቦታ', 'የነፃ ፕሮቲን ሻከር'],
    cta: 'ወደ ፕሪሚየም ግባ',
    color: 'from-gray-800 to-gray-900',
    popular: false
  }
];

const schedule = [
  { day: 'ሰኞ', classes: [{ time: '06:00 ጠዋት', name: 'የደረት እና ትሪሴፕስ' }, { time: '11:30 ከሰዓት', name: 'የጀርባ እና ቢሴፕስ' }] },
  { day: 'ማክሰኞ', classes: [{ time: '07:00 ጠዋት', name: 'እግሮች እና ኮር' }, { time: '12:00 ከሰዓት', name: 'እጆች እና ትራፕስ' }] },
  { day: 'ረቡዕ', classes: [{ time: '06:00 ጠዋት', name: 'የእረፍት ስልጠና' }, { time: '11:30 ከሰዓት', name: 'የደረት እና ጀርባ' }] },
  { day: 'ሐሙስ', classes: [{ time: '07:00 ጠዋት', name: 'እጆች' }, { time: '12:00 ከሰዓት', name: 'እግሮች' }] },
  { day: 'አርብ', classes: [{ time: '06:00 ጠዋት', name: 'ሙሉ አካል' }, { time: '11:30 ከሰዓት', name: 'የድንበር ነጥብ ስልጠና' }] },
  { day: 'ቅዳሜ', classes: [{ time: '09:00 ጠዋት', name: 'ከፍተኛ ኢንተንሲቲ ስልጠና' }, { time: '5:00 ከሰዓት', name: 'የፖዚንግ ልምምድ' }] },
  { day: 'እሑድ', classes: [{ time: '10:00 ጠዋት', name: 'መልሶ ማግኛ እና እንቅስቃሴ' }] },
];

const socialMedia = [
  { icon: <Instagram className="h-4 w-4" />, url: 'https://instagram.com/habibbelaygym', label: 'Instagram' },
  { icon: <Facebook className="h-4 w-4" />, url: 'https://facebook.com/habibbelaygym', label: 'Facebook' },
  { icon: <Youtube className="h-4 w-4" />, url: 'https://youtube.com/@habibbelaygym', label: 'YouTube' },
  { icon: <MessageCircle className="h-4 w-4" />, url: `https://wa.me/${WHATSAPP_NUMBER}`, label: 'WhatsApp' },
];

const App = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [language, setLanguage] = useState<Language>('am');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscriptionEmail, setSubscriptionEmail] = useState('');
  const [activeGallery, setActiveGallery] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  const t = translations[language];

  // Set isMounted to true on client-side
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Only run auto-rotate on client side
  useEffect(() => {
    if (!isMounted) return;

    const interval = setInterval(() => {
      setActiveGallery(prev => (prev + 1) % galleryImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isMounted]);

  const toggleMenu = () => {
    setIsMenuOpen(prev => !prev);
  };

  // Scroll to section handler
  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      if (isMenuOpen) {
        setIsMenuOpen(false);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Here you would typically send to your backend
    console.log('Form submitted:', formData);

    // Send WhatsApp message
    const whatsappMessage = `New Contact Form Submission:\nName: ${formData.name}\nEmail: ${formData.email}\nMessage: ${formData.message}`;
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

    // Only open window on client side
    if (typeof window !== 'undefined') {
      window.open(whatsappUrl, '_blank');
    }

    // Reset form
    setFormData({ name: '', email: '', message: '' });
    setIsSubmitting(false);

    // Show success message
    alert(language === 'am' ? 'አመሰግናለሁ! መልዕክትህ ተልኮአል። በቅርቡ እናገኝሃለን።' : 'Thank you! Your message has been sent. We will contact you soon.');
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscriptionEmail) return;

    // Here you would typically send to your newsletter service
    console.log('Subscription:', subscriptionEmail);

    // Clear input
    setSubscriptionEmail('');

    // Show success message
    alert(language === 'am' ? 'አመሰግናለሁ ለመመዝገብህ! በቅርቡ ዜና እናገኝሃለን።' : 'Thank you for subscribing! You will receive updates soon.');
  };

  // Don't render animated background elements on server
  const renderBackgroundElements = () => {
    if (!isMounted) return null;

    return (
      <>
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 bg-teal-400/10 rounded-full"
            initial={{ y: -100, x: Math.random() * 100 }}
            animate={{
              y: '100vh',
              x: Math.random() * 100 - 50
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              delay: Math.random() * 5
            }}
          />
        ))}
      </>
    );
  };

  const stats = [
    { value: '24/7', label: t.hero.stat1, icon: <Clock className="h-5 w-5" /> },
    { value: '50+', label: t.hero.stat2, icon: <Users className="h-5 w-5" /> },
    { value: '100%', label: t.hero.stat3, icon: <Heart className="h-5 w-5" /> },
    { value: '5★', label: 'ደረጃ', icon: <Star className="h-5 w-5" /> },
  ];

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      {/* WhatsApp Floating Button - Only show on client */}
      {isMounted && (
        <motion.a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 right-6 z-50 bg-green-500 text-white p-3 rounded-full shadow-lg hover:bg-green-600 transition-all duration-300 hover:scale-110 flex items-center space-x-2 shadow-green-500/30"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="text-sm font-medium hidden sm:inline">WhatsApp</span>
        </motion.a>
      )}

      {/* Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm shadow-lg border-b border-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center relative">
          <a href="#" className="flex items-center space-x-2 group">
            <div className="relative h-10 w-10">
              <Image
                src="/hb_logo.png"
                alt="Habib Belay Gym House Logo"
                fill
                className="object-contain group-hover:scale-110 transition-transform duration-300"
                priority
              />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              ሃቢብ በላይ ጂም ሃውስ
            </span>
          </a>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-8">
            {Object.entries(t.nav).slice(0, -1).map(([key, value]) => (
              <a
                key={key}
                href={`#${key}`}
                onClick={(e) => scrollToSection(e, key)}
                className="text-sm text-gray-300 hover:text-white transition-colors font-medium hover:scale-105"
              >
                {value}
              </a>
            ))}

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="ml-4 bg-gray-800 border border-gray-700 text-sm rounded-lg px-3 py-1.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500 hover:border-teal-500 transition-colors"
            >
              <option value="am">አማርኛ</option>
              <option value="en">English</option>
              <option value="ti">ትግርኛ</option>
              <option value="om">Oromiffa</option>
            </select>

            <a
              href="/dashboard"
              className="ml-4 px-5 py-2 rounded-lg bg-teal-600 text-sm font-semibold text-white hover:bg-teal-700 transition-all duration-300 hover:scale-105 shadow-lg"
            >
              {t.nav.signIn}
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden relative z-50">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleMenu();
              }}
              className="focus:outline-none p-2 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer"
              type="button"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="h-5 w-5 text-white" /> : <Menu className="h-5 w-5 text-white" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden flex-col items-center bg-gray-800 space-y-4 py-6 px-4 overflow-hidden absolute top-full left-0 right-0 z-50 shadow-lg"
              >
                {Object.entries(t.nav).slice(0, -1).map(([key, value]) => (
                  <a
                    key={key}
                    href={`#${key}`}
                    onClick={(e) => {
                      scrollToSection(e, key);
                      toggleMenu();
                    }}
                    className="hover:text-teal-400 transition-colors w-full text-center py-3 text-sm font-medium"
                  >
                    {value}
                  </a>
                ))}

                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="w-full bg-gray-900 border border-gray-700 text-sm rounded-lg px-4 py-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="am">አማርኛ</option>
                  <option value="en">English</option>
                  <option value="ti">ትግርኛ</option>
                  <option value="om">Oromiffa</option>
                </select>

                <a
                  href="/dashboard"
                  className="w-full text-center px-6 py-3 rounded-lg bg-teal-600 text-sm font-semibold text-white hover:bg-teal-700 transition-all duration-300"
                >
                  {t.nav.signIn}
                </a>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </motion.nav>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative w-full min-h-[90vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
          {/* Background Image with Parallax */}
          <div
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: 'url(/hero-bg.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundAttachment: isMounted ? 'fixed' : 'scroll',
              backgroundRepeat: 'no-repeat'
            }}
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-gray-900 z-0"></div>

          {/* Animated Background Elements - Only on client */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            {renderBackgroundElements()}
          </div>

          <div className="relative z-10 text-center max-w-4xl px-4 py-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-6"
            >
              <span className="inline-block px-4 py-1.5 text-xs font-semibold tracking-wider text-teal-300 uppercase rounded-full bg-teal-900/30 backdrop-blur-sm border border-teal-500/30 mb-4">
                {t.hero.badge}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight text-white mb-6"
            >
              <span className="block mb-2 text-lg sm:text-xl text-teal-300">{t.hero.welcome}</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-teal-300 to-teal-400">
                HABIB BELAY GYM HOUSE
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="text-base sm:text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto leading-relaxed"
            >
              {t.hero.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="flex flex-col sm:flex-row justify-center gap-4"
            >
              <a
                href="#pricing"
                className="px-8 py-3 text-base font-semibold text-white bg-teal-600 rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 transform hover:bg-teal-700 flex items-center justify-center space-x-2 group"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <a
                href="#contact"
                className="px-8 py-3 text-base font-semibold text-white border border-teal-500/50 rounded-lg hover:bg-teal-500/10 hover:border-teal-400 transition-all duration-300 backdrop-blur-sm group"
              >
                <span className="group-hover:scale-105 transition-transform inline-block">
                  {t.hero.ctaSecondary}
                </span>
              </a>
            </motion.div>

            {/* Stats Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8 }}
              className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto px-4"
            >
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="text-center p-4 bg-gray-800/30 backdrop-blur-sm rounded-xl border border-gray-700/50 hover:border-teal-500/50 transition-all duration-300 hover:scale-105"
                >
                  <div className="flex justify-center mb-2 text-teal-400">
                    {stat.icon}
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-xs sm:text-sm text-gray-300 font-medium">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                {t.sections.aboutTitle}
              </h2>
              <div className="h-1 w-16 bg-teal-500 mx-auto mb-8"></div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="space-y-4 text-left">
                  <p className="text-gray-300 leading-relaxed">
                    በሃቢብ በላይ ጂም ሃውስ ላይ አካል ብቃት ጉዞ እንጂ መድረሻ አይደለም እንምናለን። ዘመናዊ መሳሪያዎች የተገጠመላችን ማሰልጫ እና የተማሩ አሰልጣኞቻችን ግል ድጋፍና መነሳሳት ለመስጠት ዝግጁ ናቸው።
                  </p>
                  <p className="text-gray-300 leading-relaxed">
                    ጀማሪ ነህ ወይም ተሞክሮ ያለህ አትሌት ነህ ቢሆን እንኳ፣ አላማህን እንድታሳካ የሚረዳ ምቹ አካባቢ እንዘጋጃለን።
                  </p>
                  <p className="text-gray-300 leading-relaxed">
                    እርስ በእርሳቸው የሚደግፉ እና ድንበሮቻቸውን እንዲገፉ የሚያበረታቱ ማህበረሰብ መፍጠር ላይ ትኩረታችንን እንደርሳለን።
                  </p>
                </div>

                <div className="relative h-48 sm:h-64 md:h-80 rounded-xl overflow-hidden shadow-lg">
                  <Image
                    src="/about-gym.jpg"
                    alt="About Habib Belay Gym"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-xl font-bold text-white mb-1">በ2005 ከተመሰረተ ጀምሮ</h3>
                    <p className="text-gray-200 text-sm">19+ ዓመት የባለሙያ ልምድ</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-gray-800/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                {t.sections.featuresTitle}
              </h2>
              <div className="h-1 w-16 bg-teal-500 mx-auto mb-8"></div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="bg-gray-800/50 backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-gray-700/50 hover:border-teal-500/50 transition-all duration-300 hover:scale-105 group"
                  >
                    <div className="bg-teal-500/10 p-3 rounded-lg inline-flex mb-4 group-hover:bg-teal-500/20 transition-all">
                      <div className="text-teal-400">
                        {feature.icon}
                      </div>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white mb-2">{feature.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-300">{feature.description}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Classes / Programs Section */}
        <section id="classes" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                {t.sections.classesTitle}
              </h2>
              <div className="h-1 w-16 bg-teal-500 mx-auto mb-8"></div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {services.map((service, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg hover:shadow-xl flex flex-col items-center text-center transform transition-all duration-300 hover:scale-105 group border border-gray-700/50 hover:border-teal-500/50"
                  >
                    <div className="bg-teal-500/10 p-4 rounded-lg mb-4 group-hover:bg-teal-500/20 transition-all">
                      {service.icon}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-white mb-3">{service.title}</h3>
                    <p className="text-gray-300 mb-4 flex-grow text-xs sm:text-sm">{service.description}</p>
                    <a
                      href="#pricing"
                      className="inline-flex items-center text-teal-400 font-medium text-sm group-hover:text-teal-300 transition-colors"
                    >
                      እቅዱን ይመልከቱ
                      <ChevronRight className="h-3 w-3 ml-1 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
                className="text-center mt-12"
              >
                <a
                  href="#schedule"
                  className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-teal-600 rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 group"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  {t.sections.scheduleTitle}
                  <ChevronRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Gallery Section */}
        <section className="py-16 bg-gray-800/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                {t.sections.galleryTitle}
              </h2>
              <div className="h-1 w-16 bg-teal-500 mx-auto mb-8"></div>

              <div className="relative h-64 md:h-96 rounded-xl overflow-hidden shadow-lg">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeGallery}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={galleryImages[activeGallery] || '/placeholder.jpg'}
                      alt={`Gym Gallery ${activeGallery + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  </motion.div>
                </AnimatePresence>

                {/* Gallery Navigation */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {galleryImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveGallery(index)}
                      className={`h-2 rounded-full transition-all duration-300 ${activeGallery === index
                        ? 'w-6 bg-teal-400'
                        : 'w-2 bg-gray-400/50 hover:bg-gray-300'
                        }`}
                    />
                  ))}
                </div>

                {/* Navigation Arrows */}
                <button
                  onClick={() => setActiveGallery(prev => (prev - 1 + galleryImages.length) % galleryImages.length)}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-all hover:scale-110"
                >
                  <ChevronRight className="h-4 w-4 rotate-180" />
                </button>
                <button
                  onClick={() => setActiveGallery(prev => (prev + 1) % galleryImages.length)}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-all hover:scale-110"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Trainers Section */}
        <section id="trainers" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                {t.sections.testimonialsTitle}
              </h2>
              <div className="h-1 w-16 bg-teal-500 mx-auto mb-8"></div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {trainers.map((trainer, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl text-center transform transition-all duration-300 hover:scale-105 group border border-gray-700/50 hover:border-teal-500/50"
                  >
                    <div className="relative w-32 h-32 mx-auto mb-4">
                      <div className="absolute inset-0 bg-teal-500/10 rounded-full opacity-20 group-hover:opacity-30 transition-opacity"></div>
                      <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-gray-700 group-hover:border-teal-500 transition-colors">
                        <Image
                          src={trainer.image}
                          alt={trainer.name}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-white mb-1">{trainer.name}</h3>
                    <p className="text-sm font-medium text-teal-400 mb-2">{trainer.specialty}</p>
                    <div className="inline-flex items-center bg-gray-800/50 px-3 py-1 rounded-full mb-3">
                      <Award className="h-3 w-3 text-yellow-400 mr-1" />
                      <span className="text-xs text-gray-300">{trainer.experience} የስራ ልምድ</span>
                    </div>

                    <p className="text-gray-300 italic mb-4 text-sm">"{trainer.quote}"</p>

                    <a
                      href="#contact"
                      className="inline-flex items-center text-teal-400 font-medium text-xs hover:text-teal-300 transition-colors group"
                    >
                      ስልጠና ይውሰዱ
                      <ChevronRight className="h-3 w-3 ml-1 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 bg-gray-900 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                {t.sections.pricingTitle}
              </h2>
              <div className="h-1 w-16 bg-teal-500 mx-auto mb-8"></div>
              <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
                የአካል ብቃት ጉዞህን የሚያስገባ ፍጹም እቅድ ይምረጡ
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                {pricingTiers.map((tier, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className={`relative bg-gradient-to-b ${tier.color} p-6 rounded-xl shadow-lg hover:shadow-xl transform transition-all duration-300 hover:scale-105 ${tier.popular ? 'lg:scale-105 lg:z-10 ring-1 ring-teal-400' : ''
                      }`}
                  >
                    {tier.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-teal-600 text-white font-bold px-4 py-1 rounded-full text-xs">
                          በጣም የሚመከር
                        </span>
                      </div>
                    )}

                    <div className="text-center mb-6 pt-2">
                      <h3 className="text-2xl font-bold text-white mb-2">{tier.title}</h3>
                      <div className="flex items-center justify-center">
                        <span className="text-4xl font-extrabold text-white">{tier.price}</span>
                        <span className="text-lg text-gray-300 ml-1">{tier.period}</span>
                      </div>
                    </div>

                    <ul className="space-y-3 mb-6">
                      {tier.features.map((feature, i) => (
                        <li key={i} className="flex items-center text-gray-200 text-sm">
                          <Check className="h-4 w-4 text-teal-300 mr-2 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href="#contact"
                      className={`block w-full py-3 px-4 text-center font-medium rounded-lg transition-all duration-300 transform hover:scale-105 ${tier.popular
                        ? 'bg-white text-gray-900 hover:bg-gray-100'
                        : 'bg-gray-900/50 text-white hover:bg-gray-900/70 backdrop-blur-sm'
                        }`}
                    >
                      {tier.cta}
                    </a>

                    {tier.popular && (
                      <div className="text-center mt-4">
                        <p className="text-xs text-teal-300 font-medium">
                          <Star className="h-3 w-3 inline mr-1" />
                          500+ ደንበኞች ይህን እቅድ መርጠዋል
                        </p>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                viewport={{ once: true }}
                className="mt-12 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 max-w-2xl mx-auto"
              >
                <h3 className="text-xl font-bold text-white mb-3">የተለየ አማራጭ</h3>
                <p className="text-gray-300 mb-4 text-sm">
                  የቤተሰብ እና የቡድን ቅናሾችን ለማግኘት በይገኙን። እስከ 30% ቅናሽ ላይ የሚደርስ የቡድን እቅድ አለን።
                </p>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=ስለ ቡድን ቅናሽ መረጃ እፈልጋለሁ`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-all text-sm"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  በWhatsApp ያነጋግሩን
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Schedule Section */}
        <section id="schedule" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                {t.sections.scheduleTitle}
              </h2>
              <div className="h-1 w-16 bg-teal-500 mx-auto mb-8"></div>

              <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-700/50">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="bg-gray-900/50">
                        <th className="px-4 py-3 text-left text-sm font-bold text-white">ቀን</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-white">ሰዓት</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-white">ክፍል</th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-white">አሰልጣኝ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedule.map((dayData, index) => (
                        <React.Fragment key={index}>
                          {dayData.classes.map((cls, i) => (
                            <motion.tr
                              key={`${index}-${i}`}
                              initial={{ opacity: 0, x: -20 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: (index * 0.1) + (i * 0.05) }}
                              viewport={{ once: true }}
                              className="hover:bg-gray-800/50 transition-colors border-b border-gray-700/30"
                            >
                              {i === 0 && (
                                <td
                                  rowSpan={dayData.classes.length}
                                  className="px-4 py-3 font-bold text-gray-300 border-r border-gray-700/30"
                                >
                                  {dayData.day}
                                </td>
                              )}
                              <td className="px-4 py-3">
                                <span className="inline-flex items-center bg-teal-900/20 text-teal-300 px-3 py-1 rounded-full text-xs font-medium">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {cls.time}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-medium text-white text-sm">{cls.name}</td>
                              <td className="px-4 py-3">
                                <span className="text-gray-300 text-sm">
                                  {trainers[i % trainers.length].name}
                                </span>
                              </td>
                            </motion.tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-6 bg-gray-900/20 border-t border-gray-700/50">
                  <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="mb-4 md:mb-0">
                      <h4 className="text-lg font-bold text-white mb-1">ልዩ ማስታወሻ</h4>
                      <p className="text-gray-300 text-sm">
                        ሁሉም ክፍሎች ለመደበኛ አባላት ነፃ ናቸው። የግል ስልጠና በተጠራቀመ ሰዓት ይሰጣል።
                      </p>
                    </div>
                    <a
                      href="#contact"
                      className="px-6 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition-all transform hover:scale-105 text-sm"
                    >
                      ክፍል ይዝገቡ
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-20 bg-gray-800/30 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                {t.sections.testimonialsTitle}
              </h2>
              <div className="h-1 w-16 bg-teal-500 mx-auto mb-8"></div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {testimonials.map((testimonial, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl transform transition-all duration-300 hover:scale-105 border border-gray-700/50 hover:border-teal-500/50"
                  >
                    {/* Rating Stars */}
                    <div className="flex justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < testimonial.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'
                            }`}
                        />
                      ))}
                    </div>

                    <p className="text-gray-300 italic mb-6 leading-relaxed text-sm">
                      "{testimonial.quote}"
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="text-left">
                        <p className="font-bold text-white">{testimonial.name}</p>
                        <p className="text-xs text-gray-400">{testimonial.title}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">{testimonial.date}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                viewport={{ once: true }}
                className="mt-12"
              >
                <a
                  href="https://g.page/r/CfD_example/review"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-teal-600 rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                >
                  <Star className="h-4 w-4 mr-2" />
                  እርካታዎን ያካፍሉ
                  <ChevronRight className="h-4 w-4 ml-2" />
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-12"
            >
              {/* Contact Form */}
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">
                  {t.sections.contactTitle}
                </h2>
                <div className="h-1 w-16 bg-teal-500 mb-8"></div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                      {t.contact.namePlaceholder}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all backdrop-blur-sm text-sm"
                      placeholder={t.contact.namePlaceholder}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                      {t.contact.emailPlaceholder}
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all backdrop-blur-sm text-sm"
                      placeholder={t.contact.emailPlaceholder}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-1">
                      {t.contact.messagePlaceholder}
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all backdrop-blur-sm resize-none text-sm"
                      placeholder={t.contact.messagePlaceholder}
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full px-6 py-3 text-sm font-medium text-white bg-teal-600 rounded-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 transform disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin h-4 w-4 mr-2 text-white" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        በመላክ ላይ...
                      </span>
                    ) : (
                      t.contact.sendButton
                    )}
                  </button>
                </form>
              </div>

              {/* Contact Info & Map */}
              <div>
                <div className="space-y-6 mb-8">
                  <div className="flex items-start space-x-3">
                    <div className="bg-teal-500/10 p-3 rounded-lg">
                      <Phone className="h-5 w-5 text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{t.contact.phoneLabel}</h3>
                      <a href={`tel:${GYM_PHONE}`} className="text-gray-300 hover:text-teal-400 transition-colors text-sm">
                        {GYM_PHONE}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="bg-teal-500/10 p-3 rounded-lg">
                      <Mail className="h-5 w-5 text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{t.contact.emailLabel}</h3>
                      <a href={`mailto:${GYM_EMAIL}`} className="text-gray-300 hover:text-teal-400 transition-colors text-sm">
                        {GYM_EMAIL}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="bg-teal-500/10 p-3 rounded-lg">
                      <MapPin className="h-5 w-5 text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{t.contact.addressLabel}</h3>
                      <p className="text-gray-300 text-sm">{GYM_ADDRESS}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="bg-teal-500/10 p-3 rounded-lg">
                      <Clock className="h-5 w-5 text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{t.contact.hoursLabel}</h3>
                      <p className="text-gray-300 text-sm">{t.contact.hoursValue}</p>
                    </div>
                  </div>
                </div>

                {/* Social Media */}
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-white mb-4">በማህበራዊ ሚዲያ ይከተሉን</h3>
                  <div className="flex space-x-3">
                    {socialMedia.map((social, index) => (
                      <a
                        key={index}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-gray-800/50 hover:bg-gray-700/50 p-3 rounded-lg transition-all duration-300 hover:scale-110 border border-gray-700/50 hover:border-teal-500/50 group"
                      >
                        <div className="text-teal-400 group-hover:text-teal-300 transition-colors">
                          {social.icon}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* Map */}
                <div className="rounded-xl overflow-hidden shadow-lg h-64 border border-gray-700/50">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.7224420857775!2d38.763413174566585!3d9.022076688173134!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85f0f8e41e1b%3A0x5c72f1e5b0a3a3b4!2sAddis%20Ababa%2C%20Ethiopia!5e0!3m2!1sen!2set!4v1648150877740!5m2!1sen!2set"
                    className="w-full h-full border-0"
                    loading="lazy"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Logo & Description */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="relative h-10 w-10">
                  <Image
                    src="/hb_logo.png"
                    alt="Habib Belay Gym House Logo"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="text-xl font-bold text-white">
                  ሃቢብ በላይ ጂም ሃውስ
                </span>
              </div>
              <p className="text-gray-400 text-sm mb-6">
                አካል ብቃት እና ደህንነት ለሁሉም የሚደረግበት ቦታ። የእርስዎን የአካል ብቃት ጉዞ አብረን እንጀምራለን።
              </p>

              {/* Newsletter Subscription */}
              <form onSubmit={handleSubscribe} className="space-y-3">
                <h4 className="text-sm font-bold text-white mb-1">{t.footer.subscribe}</h4>
                <div className="flex">
                  <input
                    type="email"
                    value={subscriptionEmail}
                    onChange={(e) => setSubscriptionEmail(e.target.value)}
                    className="flex-grow px-3 py-2 bg-gray-800 border border-gray-700 text-white rounded-l-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                    placeholder={t.footer.emailPlaceholder}
                    required
                  />
                  <button
                    type="submit"
                    className="px-4 bg-teal-600 text-white font-medium rounded-r-lg hover:bg-teal-700 transition-all text-sm"
                  >
                    {t.footer.subscribeButton}
                  </button>
                </div>
              </form>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-bold text-white mb-4">ፈጣን አገናኞች</h4>
              <ul className="space-y-2">
                {Object.entries(t.nav).slice(0, -1).map(([key, value]) => (
                  <li key={key}>
                    <a
                      href={`#${key}`}
                      onClick={(e) => scrollToSection(e, key)}
                      className="text-gray-400 hover:text-teal-400 transition-colors flex items-center group text-sm"
                    >
                      <ChevronRight className="h-3 w-3 mr-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {value}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div>
              <h4 className="text-lg font-bold text-white mb-4">አገልግሎቶች</h4>
              <ul className="space-y-2">
                {services.map((service, index) => (
                  <li key={index}>
                    <a href="#classes" className="text-gray-400 hover:text-teal-400 transition-colors text-sm">
                      {service.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-lg font-bold text-white mb-4">ህጋዊ</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-gray-400 hover:text-teal-400 transition-colors text-sm">
                    {t.footer.privacy}
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-teal-400 transition-colors text-sm">
                    {t.footer.terms}
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-teal-400 transition-colors text-sm">
                    {t.footer.blog}
                  </a>
                </li>
              </ul>

              {/* Payment Methods */}
              <div className="mt-6">
                <h5 className="text-sm font-semibold text-white mb-2">የክፍያ ዘዴዎች</h5>
                <div className="flex space-x-2">
                  <div className="bg-gray-800 p-2 rounded">
                    <span className="text-white font-bold text-xs">CBE</span>
                  </div>
                  <div className="bg-gray-800 p-2 rounded">
                    <span className="text-white font-bold text-xs">ሃላፊነት</span>
                  </div>
                  <div className="bg-gray-800 p-2 rounded">
                    <span className="text-white font-bold text-xs">እንጦጦ</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-gray-800">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="flex space-x-4">
                {socialMedia.map((social, index) => (
                  <a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-teal-400 transition-colors"
                    aria-label={social.label}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>

              <p className="text-gray-500 text-center text-sm">
                {t.footer.rights}
              </p>

              <div className="text-gray-500 text-xs">
                Designed by Dawit for Ethiopia
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;