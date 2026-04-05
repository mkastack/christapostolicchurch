import React, { createContext, useContext, useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
console.log("ANTIGRAVITY_CHECK: ACTIVE_CONTENT_CONTEXT_V4");
import { supabase } from "@/lib/supabase";

export interface Ministry {
  id: string;
  name: string;
  description: string;
  activities: string[];
  iconName: string; 
  color: string;
  image?: string;
}

export interface Leader {
  id?: string;
  name: string;
  role: string;
  image: string;
}

export interface Event {
  id: number | string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  category: string;
  type: string;
  featured: boolean;
}

export interface VideoSermon {
  id: number | string;
  title: string;
  preacher: string;
  date: string;
  duration: string;
  topic: string;
  thumbnail: string;
  videoUrl: string;
}

export interface TextSermon {
  id: number | string;
  title: string;
  preacher: string;
  date: string;
  readTime: string;
  topic: string;
  excerpt: string;
}

export interface HeroImages {
  home: string;
  about: string;
  ministries: string;
  events: string;
  sermons: string;
}

export interface ContactInfo {
  phone1: string;
  phone2: string;
  email: string;
  address: string;
  locationLink: string;
  serviceTimes: {
    sunday: string;
    wednesday: string;
    friday: string;
  };
}

export interface BankDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branch: string;
}

export interface SiteContent {
  ministries: Ministry[];
  leaders: Leader[];
  beliefs: string[];
  history: string;
  vision: string;
  mission: string;
  welcomeText1: string;
  welcomeText2: string;
  events: Event[];
  videoSermons: VideoSermon[];
  textSermons: TextSermon[];
  heroImages: HeroImages;
  contactInfo: ContactInfo;
  bankDetails: BankDetails;
}

interface ContentContextType {
  content: SiteContent;
  updateContent: (newContent: Partial<SiteContent>) => void;
  /** Pass explicit content from admin local state so saves are not stale after updateContent. */
  saveChanges: (contentToSave?: SiteContent) => Promise<void>;
  isLoading: boolean;
  refreshContent: () => Promise<void>;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error("useContent must be used within a ContentProvider");
  }
  return context;
};

const initialContent: SiteContent = {
  ministries: [
    {
      id: "men",
      name: "Men's Ministry",
      description: "Building strong men of faith and character through fellowship and the word.",
      activities: ["Monthly Meetings", "Prayer Breakfasts", "Men's Fellowship"],
      iconName: "Users",
      color: "bg-blue-600"
    },
    {
      id: "women",
      name: "Women's Ministry",
      description: "Empowering women to serve, lead, and grow in their spiritual journey.",
      activities: ["Weekly Bible Study", "Community Outreach", "Women's Conference"],
      iconName: "Heart",
      color: "bg-pink-600"
    },
    {
      id: "youth",
      name: "Youth Ministry",
      description: "Equipping the next generation of leaders with biblical principles and purpose.",
      activities: ["Youth Service", "Mentorship Programs", "Annual Camp"],
      iconName: "Zap",
      color: "bg-yellow-600"
    },
    {
      id: "children",
      name: "Children's Church",
      description: "Nurturing children in the word of God in a fun and engaging environment.",
      activities: ["Sunday School", "VBS", "Children's Day"],
      iconName: "Baby",
      color: "bg-green-600"
    },
    {
      id: "evangelism",
      name: "Evangelism",
      description: "Spreading the Gospel of Jesus Christ to our community and beyond.",
      activities: ["Street Preaching", "Tract Distribution", "Home Visits"],
      iconName: "Globe",
      color: "bg-red-600"
    },
    {
      id: "media",
      name: "Media Team",
      description: "Harnessing technology and media to spread the Gospel and enhance our worship experience.",
      activities: ["Live Streaming", "Social Media", "Sound Engineering"],
      iconName: "Mic",
      color: "bg-slate-700"
    }
  ],
  leaders: [
    {
      name: "Pastor James Mensah",
      role: "General Overseer",
      image: "src/assets/rev-seth-frimpong-agyekum.jpg"
    },
    {
      name: "Elder Grace Owusu",
      role: "Associate Pastor",
      image: "src/assets/elder-ebenezer-sarpong.jpg"
    },
    {
      name: "Deacon Samuel Asante",
      role: "Church Administrator",
      image: "src/assets/elder-samuel-tettey.jpg"
    }
  ],
  beliefs: [
    "We believe in one God, eternally existent in three persons: Father, Son, and Holy Spirit.",
    "We believe in the deity of our Lord Jesus Christ, His virgin birth, His sinless life, His miracles.",
    "We believe in the present ministry of the Holy Spirit, by whose indwelling the Christian is enabled to live a godly life.",
    "We believe in the resurrection of both the saved and the lost.",
    "We believe in the spiritual unity of believers in our Lord Jesus Christ."
  ],
  history: "Christ Apostolic Church International has a rich heritage spanning decades of faithful service to God and community. Our Bubiashie Central assembly stands as a beacon of hope in the heart of Accra, Ghana. Founded on the principles of prayer, faith, and evangelism, we have grown from a small gathering to a vibrant congregation serving hundreds of families.",
  vision: "To be a Spirit-filled, Christ-centered community that transforms lives, builds strong families, and impacts nations with the Gospel of Jesus Christ.",
  mission: "To worship God, win souls, disciple believers, and demonstrate the love of Christ through service to our community and beyond.",
  welcomeText1: "Welcome to our spiritual home. We are a family of believers dedicated to worship, growth, and service.",
  welcomeText2: "Join us as we experience the power of God together in Bubiashie Central.",
  events: [
    {
      id: 1,
      title: "Annual Prophetic Conference",
      date: "April 15-17, 2024",
      time: "6:00 PM Daily",
      location: "Main Auditorium",
      description: "A transformative encounter with the Holy Spirit.",
      category: "Special Event",
      type: "Join Now",
      featured: true
    },
    {
      id: 2,
      title: "Sunday Worship Service",
      date: "Every Sunday",
      time: "8:00 AM",
      location: "Main Auditorium",
      description: "Experience God's presence in atmosphere of worship.",
      category: "Worship",
      type: "Join Now",
      featured: false
    }
  ],
  videoSermons: [
    {
      id: 1,
      title: "Walking in Divine Purpose",
      preacher: "Rev. Seth Frimpong Agyekum",
      date: "March 10, 2024",
      duration: "45:00",
      topic: "Purpose",
      thumbnail: "src/assets/_MG_6481.jpg",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    }
  ],
  textSermons: [],
  heroImages: {
    home: "src/assets/_MG_6481.jpg",
    about: "src/assets/_MG_6481.jpg",
    ministries: "src/assets/_MG_6481.jpg",
    events: "src/assets/_MG_6481.jpg",
    sermons: "src/assets/_MG_6481.jpg",
  },
  contactInfo: {
    phone1: "+233 12 345 6789",
    phone2: "+233 98 765 4321",
    email: "info@cacibubiashie.org",
    address: "Bubiashie, Accra, Ghana",
    locationLink: "#",
    serviceTimes: {
      sunday: "8:00 AM",
      wednesday: "6:00 PM",
      friday: "7:00 PM",
    },
  },
  bankDetails: {
    bankName: "Commercial Bank",
    accountName: "CACI Bubiashie Central",
    accountNumber: "1234567890",
    branch: "Bubiashie",
  },
};

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [isLoading, setIsLoading] = useState(true);

  const fetchContent = async () => {
    setIsLoading(true);
    try {
      const [sermonsRes, eventsRes, leadersRes, ministriesRes, settingsRes] = await Promise.all([
        supabase.from('video_sermons').select('*').order('created_at', { ascending: false }),
        supabase.from('events').select('*').order('date', { ascending: false }),
        supabase.from('leaders').select('*'),
        supabase.from('ministries').select('*'),
        supabase.from('site_settings').select('*')
      ]);

      const newContent: SiteContent = JSON.parse(JSON.stringify(initialContent));
      let hasNewData = false;

      if (sermonsRes.data && sermonsRes.data.length > 0) {
        newContent.videoSermons = sermonsRes.data.map((s: any) => ({
          ...s,
          videoUrl: s.video_url
        }));
        hasNewData = true;
      }

      if (eventsRes.data && eventsRes.data.length > 0) {
        newContent.events = eventsRes.data;
        hasNewData = true;
      }

      if (leadersRes.data && leadersRes.data.length > 0) {
        newContent.leaders = leadersRes.data;
        hasNewData = true;
      }
      
      if (ministriesRes.data && ministriesRes.data.length > 0) {
        newContent.ministries = ministriesRes.data.map((m: any) => ({
          ...m,
          iconName: m.icon_name || 'BookOpen'
        }));
        hasNewData = true;
      }

      if (settingsRes.data && settingsRes.data.length > 0) {
        settingsRes.data.forEach((setting: any) => {
          if (setting.key === 'hero_images') newContent.heroImages = { ...newContent.heroImages, ...setting.value };
          if (setting.key === 'contact_info') newContent.contactInfo = { ...newContent.contactInfo, ...setting.value };
          if (setting.key === 'bank_details') newContent.bankDetails = { ...newContent.bankDetails, ...setting.value };
          if (setting.key === 'about_text') {
             newContent.history = setting.value.history || newContent.history;
             newContent.vision = setting.value.vision || newContent.vision;
             newContent.mission = setting.value.mission || newContent.mission;
             newContent.welcomeText1 = setting.value.welcomeText1 || newContent.welcomeText1;
             newContent.welcomeText2 = setting.value.welcomeText2 || newContent.welcomeText2;
             newContent.beliefs = setting.value.beliefs || newContent.beliefs;
          }
        });
        hasNewData = true;
      }

      if (hasNewData) {
        setContent(newContent);
      }
    } catch (error) {
      console.error("Error fetching content:", error);
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    fetchContent();
  }, []);

  const updateContent = (newContent: Partial<SiteContent>) => {
    setContent((prev) => ({ ...prev, ...newContent }));
  };

  const saveChanges = async (contentToSave?: SiteContent) => {
    const c = contentToSave ?? content;
    try {
      const { error } = await supabase.from('site_settings').upsert([
        { key: 'hero_images', value: c.heroImages, updated_at: new Date().toISOString() },
        { key: 'contact_info', value: c.contactInfo, updated_at: new Date().toISOString() },
        { key: 'bank_details', value: c.bankDetails, updated_at: new Date().toISOString() },
        { 
          key: 'about_text', 
          value: { 
            history: c.history, 
            vision: c.vision, 
            mission: c.mission,
            welcomeText1: c.welcomeText1,
            welcomeText2: c.welcomeText2,
            beliefs: c.beliefs
          },
          updated_at: new Date().toISOString()
        }
      ]);

      if (error) throw error;
    } catch (error) {
      console.error("Error saving content:", error);
      throw error;
    }
  };

  const value = React.useMemo(() => ({
    content,
    updateContent,
    saveChanges,
    isLoading,
    refreshContent: fetchContent
  }), [content, isLoading]);

  return (
    <ContentContext.Provider value={value}>
      {isLoading && (
        <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-[9999]">
          <Loader2 className="w-12 h-12 text-church-red animate-spin mb-4" />
          <p className="text-church-deep-blue font-serif italic animate-pulse tracking-wide">
            Preparing your experience...
          </p>
        </div>
      )}
      {children}
    </ContentContext.Provider>
  );
};
