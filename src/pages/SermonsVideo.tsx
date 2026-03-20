import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Play, Clock, User, Filter, Search, Share2, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useContent } from "@/context/ContentContext";
import { resolveImage } from "@/lib/image-utils";

const topics = ["All Topics", "Faith", "Prayer", "Purpose", "Salvation", "Family"];

export default function VideoSermonsPage() {
  const { content } = useContent();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("All Topics");

  const videoSermons = content?.videoSermons || [];
  const featuredSermon = videoSermons.length > 0 ? videoSermons[0] : null;
  const otherSermons = videoSermons.length > 1 ? videoSermons.slice(1) : [];

  const filteredSermons = (selectedTopic === "All Topics" ? otherSermons : videoSermons).filter((sermon) => {
    const matchesSearch = (sermon.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (sermon.preacher || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTopic = selectedTopic === "All Topics" || sermon.topic === selectedTopic;
    return matchesSearch && matchesTopic;
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-16 bg-gradient-holy text-white relative">
          <div className="absolute inset-0">
            {content?.heroImages?.sermons && (
              <img
                src={resolveImage(content.heroImages.sermons)}
                alt="Sermons Header"
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-hero-overlay" />
          </div>
          <div className="container mx-auto px-6 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mx-auto text-center"
            >
              <span className="inline-block px-4 py-1.5 bg-white/10 text-white rounded-full text-sm font-medium mb-4">
                Video Sermons
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-6">
                Watch Our Sermons
              </h1>
              <p className="text-white/80 text-lg">
                Experience powerful messages that will strengthen your faith and transform your life.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Featured Sermon */}
        {featuredSermon && (
          <section className="py-20 bg-background relative overflow-hidden">
            <div className="container mx-auto px-6">
              <div className="flex flex-col lg:flex-row gap-12 items-center">
                <motion.div 
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="flex-1 w-full"
                >
                  <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl group">
                    <img 
                      src={resolveImage(featuredSermon.thumbnail)} 
                      alt={featuredSermon.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => window.open(featuredSermon.videoUrl, "_blank")}
                        className="w-20 h-20 rounded-full bg-church-red/90 text-white flex items-center justify-center shadow-2xl backdrop-blur-sm"
                      >
                        <Play className="w-10 h-10 fill-current ml-1" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="flex-1 space-y-6"
                >
                  <span className="px-4 py-1.5 bg-church-red/10 text-church-red rounded-full text-sm font-bold uppercase tracking-wider">
                    Featured Sermon
                  </span>
                  <h2 className="text-4xl sm:text-5xl font-serif font-bold text-church-deep-blue leading-tight">
                    {featuredSermon.title}
                  </h2>
                  <p className="text-muted-foreground text-lg leading-relaxed">
                    Join {featuredSermon.preacher} for a transformative message on {featuredSermon.topic}. 
                    This powerful teaching explores God's truth in a dynamic way.
                  </p>
                  <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-border">
                    <div className="flex items-center gap-2">
                       <User className="w-5 h-5 text-church-gold" />
                       <span className="font-medium">{featuredSermon.preacher}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                       <Clock className="w-5 h-5" />
                       <span>{featuredSermon.duration}</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        )}

        {/* Filters */}
        <section className="py-10 bg-white/80 backdrop-blur-md border-y border-border sticky top-20 z-40">
          <div className="container mx-auto px-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search sermons..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
                <Filter className="w-5 h-5 text-muted-foreground shrink-0" />
                {topics.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => setSelectedTopic(topic)}
                    className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      selectedTopic === topic
                        ? "bg-red-500 text-white"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Sermons Grid */}
        <section className="py-16 bg-church-cream">
          <div className="container mx-auto px-6">
            {filteredSermons.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredSermons.map((sermon, index) => (
                  <motion.article
                    key={sermon.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="group bg-card border border-border rounded-2xl shadow-[0_3px_10px_rgba(0,0,0,0.08)] hover:!shadow-[0_5px_15px_rgba(0,0,0,0.15)] hover:!-translate-y-[3px] transition-all duration-300 overflow-hidden"
                  >
                    <div className="relative overflow-hidden aspect-video">
                      <img
                        src={resolveImage(sermon.thumbnail)}
                        alt={sermon.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-church-deep-blue/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                          <Play
                          onClick={() => window.open(sermon.videoUrl, "_blank")}
                          className="w-8 h-8 text-white ml-1" />
                        </div>
                      </div>
                      <span className="absolute top-4 left-4 px-3 py-1 bg-white/10 text-white rounded-full text-xs font-medium">
                        {sermon.topic}
                      </span>
                    </div>
                    <div className="p-6 relative">
                      <div className="absolute -top-12 right-6">
                        <Button 
                          size="icon" 
                          variant="secondary" 
                          className="rounded-full shadow-lg bg-white hover:bg-church-red hover:text-white transition-colors"
                          onClick={() => {
                            if (navigator.share) {
                              navigator.share({
                                title: sermon.title,
                                text: `Watch this sermon: ${sermon.title} by ${sermon.preacher}`,
                                url: sermon.videoUrl
                              });
                            } else {
                              toast.success("Ready to share!");
                            }
                          }}
                        >
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <h3 className="font-serif font-semibold text-lg text-foreground mb-3 group-hover:text-red-500 transition-colors">
                        {sermon.title}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <User className="w-4 h-4" />
                        {sermon.preacher}
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <span className="text-sm text-muted-foreground">{sermon.date}</span>
                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          {sermon.duration}
                        </span>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-white/50 backdrop-blur-sm rounded-3xl border border-dashed border-border/60">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <BookOpen className="w-8 h-8 text-muted-foreground/40" />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-church-deep-blue mb-2">More Sermons Coming Soon</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We are currently preparing more spirit-filled messages for you. 
                    Check back shortly or browse another topic to find what you're looking for.
                  </p>
                </div>
              </div>
            )}
          </div>

            {/* View All Button */}
        <div className="text-center mt-12">
          <Button 
            variant="outline"
            size="lg"
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            onClick={() => window.open("https://www.youtube.com/@cacint_bubiashiecentral", "_blank")}
          >
            View All Sermons
          </Button>
        </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-background relative">
          <div className="absolute inset-0">
            <img
              src={resolveImage(content.heroImages.about)}
              alt="Church sanctuary"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-hero-overlay" />
          </div>
          <div className="container mx-auto px-6 text-center relative">
            <h2 className="font-serif text-2xl font-bold text-white mb-4">
              Prefer to Read?
            </h2>
            <p className="text-white mb-6">
              Access our collection of written sermons for deeper study.
            </p>
            <Button className="text-white border border-white bg-transparent" size="lg" asChild>
              <Link to="/sermons/text">Browse Text Sermons</Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
