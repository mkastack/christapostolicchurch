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
  saveChanges: () => Promise<void>;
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
      id: "1",
      name: "Men's Ministry",
      description: "Empowering men to be spiritual leaders in their homes and community.",
      activities: ["Monthly Meetings", "Prayer Breakfasts"],
      iconName: "Users",
      color: "blue"
    },
    {
      id: "2",
      name: "Women's Ministry",
      description: "Nurturing women in faith, fellowship, and service.",
      activities: ["Weekly Bible Study", "Community Outreach"],
      iconName: "Heart",
      color: "pink"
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
  events: [],
  videoSermons: [],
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

      if (sermonsRes.data) {
        newContent.videoSermons = sermonsRes.data.map((s: any) => ({
          ...s,
          videoUrl: s.video_url
        }));
      }
      if (eventsRes.data) newContent.events = eventsRes.data;
      if (leadersRes.data) newContent.leaders = leadersRes.data;
      
      if (ministriesRes.data) {
        newContent.ministries = ministriesRes.data.map((m: any) => ({
          ...m,
          iconName: m.icon_name || 'BookOpen'
        }));
      }

      if (settingsRes.data) {
        settingsRes.data.forEach((setting: any) => {
          if (setting.key === 'hero_images') newContent.heroImages = { ...newContent.heroImages, ...setting.value };
          if (setting.key === 'contact_info') newContent.contactInfo = { ...newContent.contactInfo, ...setting.value };
          if (setting.key === 'bank_details') newContent.bankDetails = { ...newContent.bankDetails, ...setting.value };
          if (setting.key === 'about_text') {
             newContent.history = setting.value.history || "";
             newContent.vision = setting.value.vision || "";
             newContent.mission = setting.value.mission || "";
             newContent.welcomeText1 = setting.value.welcomeText1 || "";
             newContent.welcomeText2 = setting.value.welcomeText2 || "";
             newContent.beliefs = setting.value.beliefs || [];
          }
        });
      }

      setContent(newContent);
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

  const saveChanges = async () => {
    try {
      const { error } = await supabase.from('site_settings').upsert([
        { key: 'hero_images', value: content.heroImages, updated_at: new Date().toISOString() },
        { key: 'contact_info', value: content.contactInfo, updated_at: new Date().toISOString() },
        { key: 'bank_details', value: content.bankDetails, updated_at: new Date().toISOString() },
        { 
          key: 'about_text', 
          value: { 
            history: content.history, 
            vision: content.vision, 
            mission: content.mission,
            welcomeText1: content.welcomeText1,
            welcomeText2: content.welcomeText2,
            beliefs: content.beliefs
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
