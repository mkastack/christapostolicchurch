import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, Heart, Music, BookOpen, Globe, Mic, LucideIcon } from "lucide-react";
import { useContent } from "@/context/ContentContext";

const iconMap: Record<string, LucideIcon> = {
  Users, Heart, Music, BookOpen, Globe, Mic
};

export function MinistriesSection() {
  const { content } = useContent();
  const ministries = content.ministries;

  return (
    <section className="py-20 lg:py-28 bg-background">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="inline-block px-4 py-1.5 bg-church-gold/10 text-church-red rounded-full text-sm font-medium mb-4">
            Our Ministries
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Find Your Place to Serve
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Discover various ministries where you can use your gifts to serve God 
            and contribute to our church family.
          </p>
        </motion.div>

        {/* Ministries Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ministries.map((ministry, index) => (
            <motion.div
              key={ministry.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
            >
              <Link
                to={`/ministries#${ministry.id}`}
                className="block group h-full"
              >
                <div className="relative h-full bg-card rounded-2xl p-8 transition-all duration-500 group-hover:bg-church-deep-blue group-hover:!shadow-[0_30px_60px_rgba(0,0,0,0.15)] group-hover:!-translate-y-[8px] group-hover:scale-[1.02] overflow-hidden border border-border group-hover:border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                  {/* Decorative Elements */}
                  <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-church-gold/5 group-hover:bg-white/5 transition-colors duration-500" />
                  <div className="absolute -bottom-10 -left-10 w-24 h-24 rounded-full bg-church-red/5 group-hover:bg-white/5 transition-colors duration-500" />
                  
                  <div className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-church-gold/10 group-hover:bg-white/10 flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 group-hover:-rotate-3 group-hover:shadow-xl group-hover:shadow-black/20">
                      {(() => {
                        const Icon = iconMap[ministry.iconName] || Users;
                        return <Icon className="w-8 h-8 text-church-red group-hover:text-white transition-all duration-500" />;
                      })()}
                    </div>
                    <h3 className="font-serif font-semibold text-xl text-foreground group-hover:text-white mb-2 transition-colors">
                      {ministry.name}
                    </h3>
                    <p className="text-muted-foreground group-hover:text-white/80 transition-colors">
                      {ministry.description}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
