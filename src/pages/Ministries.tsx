import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Users, Heart, Music, BookOpen, Globe, Mic, Baby, Briefcase, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import mediaTechnicalImage from "@/assets/_MG_6481.jpg";
import { useContent } from "@/context/ContentContext";
import { resolveImage } from "@/lib/image-utils";

const iconMap: Record<string, LucideIcon> = {
  Users, Heart, Music, BookOpen, Globe, Mic, Baby, Briefcase
};

export default function MinistriesPage() {
  const { content } = useContent();
  const ministries = content.ministries;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-20 bg-gradient-holy text-white relative">
          <div className="absolute inset-0">
            <img
              src={resolveImage(content.heroImages.ministries)}
              alt="Church sanctuary"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-hero-overlay" />
          </div>
          <div className="container mx-auto px-6 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mx-auto text-center"
            >
              <span className="inline-block px-4 py-1.5 bg-white/10 text-white rounded-full text-sm font-medium mb-4">
                Our Ministries
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
                Find Your Place to Serve
              </h1>
              <p className="text-white/80 text-lg">
                Discover various ministries where you can use your gifts to serve God 
                and contribute to our church family.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Ministries List */}
        <section className="py-20 bg-church-cream">
          <div className="container mx-auto px-6">
            <div className="space-y-16">
              {ministries.map((ministry, index) => (
                <motion.div
                  key={ministry.id}
                  id={ministry.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="scroll-mt-32"
                >
                  <div className={`group bg-card border border-border rounded-3xl overflow-hidden shadow-[0_3px_10px_rgba(0,0,0,0.08)] hover:!shadow-[0_20px_40px_rgba(0,0,0,0.1)] hover:!-translate-y-[3px] hover:scale-[1.005] transition-all duration-300 ${
                    index % 2 === 0 ? "" : "lg:flex-row-reverse"
                  }`}>
                    <div className="grid lg:grid-cols-2">
                      <div className={`p-8 sm:p-12 ${index % 2 === 0 ? "" : "lg:order-2"}`}>
                        <div className={`w-16 h-16 rounded-2xl ${ministry.color} flex items-center justify-center mb-6 shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/10`}>
                          {(() => {
                            const Icon = iconMap[ministry.iconName] || Users;
                            return <Icon className="w-8 h-8 text-white transition-all duration-300 transform group-hover:drop-shadow-md" />;
                          })()}
                        </div>
                        <h2 className="font-serif text-2xl font-bold text-foreground mb-3">
                          {ministry.name}
                        </h2>
                        <p className="text-muted-foreground text-sm mb-6 text-justify leading-tight">
                          {ministry.description}
                        </p>
                        <div className="mb-8">
                          <h4 className="font-semibold text-foreground mb-3">Key Activities:</h4>
                          <ul className="grid grid-cols-2 gap-2">
                            {ministry.activities.map((activity) => (
                              <li key={activity} className="flex items-center gap-2 text-muted-foreground">
                                <span className="w-1.5 h-1.5 rounded-full bg-church-gold" />
                                {activity}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <Button variant="churchPrimary">Join This Ministry</Button>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-0">
                          <img
                            src={resolveImage(ministry.image || content.heroImages.ministries)}
                            alt={ministry.name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40" />
                         </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Join CTA */}
        <section className="py-16 bg-gradient-holy text-white">
          <div className="container mx-auto px-6 text-center">
            <h2 className="font-serif text-3xl font-bold mb-4">
              Ready to Get Involved?
            </h2>
            <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
              We'd love to help you find the right ministry for your gifts and calling. 
              Contact us to learn more about how you can serve.
            </p>
            <Button className="bg-red-500 text-white" size="lg">
              Contact Ministry Office
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
