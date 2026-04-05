import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useContent, Ministry, Leader } from "@/context/ContentContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Save, LayoutDashboard, Users, Info, BookOpen, Video, Calendar, Image as ImageIcon, Phone, MessageSquare, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Event, VideoSermon } from "@/context/ContentContext";
import { FileUploader } from "@/components/admin/FileUploader";
import { supabase } from "@/lib/supabase";

const AUTHORIZED_EMAILS = ["mkastack373@gmail.com", "mycrush120@yahoo.com"];

export default function AdminPage() {
  const { content, updateContent, saveChanges, refreshContent } = useContent();
  const [localContent, setLocalContent] = useState(content);
  const [emailInput, setEmailInput] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(
    sessionStorage.getItem("is_admin_authenticated") === "true"
  );
  const [prayerRequests, setPrayerRequests] = useState<any[]>([]);
  const [testimonySubmissions, setTestimonySubmissions] = useState<any[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(false);

  // Sync internal state with context when fetched
  useEffect(() => {
    setLocalContent(content);
  }, [content]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (AUTHORIZED_EMAILS.includes(emailInput.toLowerCase())) {
      setIsAuthenticated(true);
      sessionStorage.setItem("is_admin_authenticated", "true");
      toast.success("Welcome back, Administrator!");
    } else {
      toast.error("Unauthorized email address.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("is_admin_authenticated");
    toast.info("Logged out successfully.");
  };

  const handleSaveSettings = async () => {
    try {
      setIsDataLoading(true);
      updateContent(localContent);
      await saveChanges(localContent);
      toast.success("Settings saved successfully!");
    } catch (e: any) {
      toast.error("Failed to save: " + e.message);
    } finally {
      setIsDataLoading(false);
    }
  };

  const fetchAdminData = async () => {
    setIsDataLoading(true);
    try {
      const [prResponse, tResponse] = await Promise.all([
        supabase.from('prayer_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('testimonies').select('*').order('created_at', { ascending: false })
      ]);

      if (prResponse.error) throw prResponse.error;
      if (tResponse.error) throw tResponse.error;

      setPrayerRequests(prResponse.data || []);
      setTestimonySubmissions(tResponse.data || []);
    } catch (error: any) {
      console.error("Error fetching admin data:", error.message);
      toast.error("Failed to load dashboard data.");
    } finally {
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAdminData();
    }
  }, [isAuthenticated]);

  const deletePrayerRequest = async (id: string) => {
    try {
      const { error } = await supabase.from("prayer_requests").delete().eq("id", id);
      if (error) throw error;
      setPrayerRequests((prev) => prev.filter((p) => p.id !== id));
      toast.success("Prayer request removed.");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error("Delete failed: " + msg);
    }
  };

  const toggleTestimonyApproval = async (id: string, currentlyApproved: boolean) => {
    try {
      const { error } = await supabase
        .from("testimonies")
        .update({ is_approved: !currentlyApproved })
        .eq("id", id);
      if (error) throw error;
      setTestimonySubmissions((prev) =>
        prev.map((t) => (t.id === id ? { ...t, is_approved: !currentlyApproved } : t))
      );
      toast.success(currentlyApproved ? "Marked as pending." : "Testimony approved.");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error("Update failed: " + msg);
    }
  };

  const deleteTestimony = async (id: string) => {
    try {
      const { error } = await supabase.from("testimonies").delete().eq("id", id);
      if (error) throw error;
      setTestimonySubmissions((prev) => prev.filter((t) => t.id !== id));
      toast.success("Testimony removed.");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error("Delete failed: " + msg);
    }
  };

  // --- MINISTRY OPERATIONS ---
  const saveMinistry = async (index: number) => {
    const ministry = localContent.ministries[index];
    try {
      const { error } = await supabase.from('ministries').upsert({
        id: ministry.id,
        name: ministry.name,
        description: ministry.description,
        image: ministry.image,
        icon_name: ministry.iconName
      });
      if (error) throw error;
      toast.success(`${ministry.name} updated!`);
    } catch (e: any) {
      toast.error("Update failed: " + e.message);
    }
  };

  // --- LEADER OPERATIONS ---
  const saveLeader = async (leader: Leader) => {
    try {
      const { error } = await supabase.from('leaders').upsert(leader);
      if (error) throw error;
      toast.success(`${leader.name} updated!`);
    } catch (e: any) {
      toast.error("Save failed: " + e.message);
    }
  };

  const deleteLeader = async (id: string) => {
    try {
      const { error } = await supabase.from('leaders').delete().eq('id', id);
      if (error) throw error;
      await refreshContent();
      toast.success("Leader removed.");
    } catch (e: any) {
      toast.error("Delete failed: " + e.message);
    }
  };

  // --- EVENT OPERATIONS ---
  const saveEvent = async (event: any) => {
    try {
      const { error } = await supabase.from('events').upsert(event);
      if (error) throw error;
      toast.success("Event updated!");
    } catch (e: any) {
      toast.error("Save failed: " + e.message);
    }
  };

  const removeEventDB = async (id: string | number) => {
    try {
      const { error } = await supabase.from('events').delete().eq('id', id);
      if (error) throw error;
      await refreshContent();
      toast.success("Event deleted.");
    } catch (e: any) {
      toast.error("Delete failed: " + e.message);
    }
  };

  // --- SERMON OPERATIONS ---
  const saveSermon = async (sermon: VideoSermon) => {
    try {
      const row = {
        id: sermon.id,
        title: sermon.title,
        preacher: sermon.preacher,
        date: sermon.date,
        duration: sermon.duration,
        topic: sermon.topic,
        thumbnail: sermon.thumbnail,
        video_url: sermon.videoUrl,
      };
      const { error } = await supabase.from("video_sermons").upsert(row);
      if (error) throw error;
      toast.success("Sermon saved!");
    } catch (e: any) {
      toast.error("Save failed: " + e.message);
    }
  };

  const deleteSermon = async (id: string | number) => {
    try {
      const { error } = await supabase.from('video_sermons').delete().eq('id', id);
      if (error) throw error;
      await refreshContent();
      toast.success("Sermon deleted.");
    } catch (e: any) {
      toast.error("Delete failed: " + e.message);
    }
  };

  const addVideoSermonDB = async () => {
    const newSermon = {
      title: "New Sermon",
      preacher: "Pastor Name",
      date: new Date().toLocaleDateString(),
      topic: "Topic",
      duration: "0 min",
      thumbnail: "",
      video_url: ""
    };
    try {
      const { error } = await supabase.from('video_sermons').insert(newSermon);
      if (error) throw error;
      await refreshContent();
      toast.success("New sermon slot created!");
    } catch (e: any) {
      toast.error("Add failed: " + e.message);
    }
  };

  const addEventDB = async () => {
    const newEvent = {
        title: "New Event",
        date: "Date",
        time: "Time",
        location: "Location",
        description: "Description",
        category: "Youth",
        type: "Join Now",
        featured: false
    };
    try {
        const { error } = await supabase.from('events').insert(newEvent);
        if (error) throw error;
        await refreshContent();
    } catch (e: any) {
        toast.error("Add failed: " + e.message);
    }
  };

  const updateMinistry = (index: number, updates: Partial<Ministry>) => {
    const newMinistries = [...localContent.ministries];
    newMinistries[index] = { ...newMinistries[index], ...updates };
    setLocalContent({ ...localContent, ministries: newMinistries });
  };

  const updateLeader = (index: number, updates: Partial<Leader>) => {
    const newLeaders = [...localContent.leaders];
    newLeaders[index] = { ...newLeaders[index], ...updates };
    setLocalContent({ ...localContent, leaders: newLeaders });
  };

  const updateEvent = (index: number, updates: Partial<Event>) => {
    const newEvents = [...localContent.events];
    newEvents[index] = { ...newEvents[index], ...updates };
    setLocalContent({ ...localContent, events: newEvents });
  };
   
  const updateVideoSermon = (index: number, updates: Partial<VideoSermon>) => {
    const newSermons = [...localContent.videoSermons];
    newSermons[index] = { ...newSermons[index], ...updates };
    setLocalContent({ ...localContent, videoSermons: newSermons });
  };

  const removeEvent = (index: number) => {
    const newEvents = [...localContent.events];
    newEvents.splice(index, 1);
    setLocalContent({ ...localContent, events: newEvents });
  };

  const addVideoSermon = () => {
    setLocalContent({
      ...localContent,
      videoSermons: [...localContent.videoSermons, { 
        id: Date.now(), 
        title: "New Sermon", 
        preacher: "Preacher Name", 
        date: "Date", 
        duration: "45 min", 
        topic: "Faith", 
        thumbnail: "", 
        videoUrl: "" 
      }]
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-muted/40 flex items-center justify-center p-6">
        <Card className="w-full max-w-md shadow-2xl border-none">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 bg-church-red/10 rounded-full flex items-center justify-center mb-2">
              <Users className="w-8 h-8 text-church-red" />
            </div>
            <CardTitle className="text-3xl font-serif font-bold text-church-deep-blue">Admin Login</CardTitle>
            <CardDescription>Enter an authorized email to access the dashboard</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input 
                  id="email"
                  type="email" 
                  placeholder="admin@example.com" 
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="bg-muted/50"
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-red text-white py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all">
                Enter Dashboard
              </Button>
            </form>

            <div className="pt-6 border-t border-border/50 text-xs text-muted-foreground space-y-2">
              <p className="font-bold text-church-deep-blue">Authorized Admin Emails:</p>
              <ul className="list-disc list-inside space-y-1">
                {AUTHORIZED_EMAILS.map(email => (
                  <li key={email} className="hover:text-church-red cursor-pointer transition-colors" onClick={() => setEmailInput(email)}>
                    {email}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[10px] bg-church-gold/10 p-2 rounded border border-church-gold/20 leading-relaxed italic">
                Note: If you haven't run the SQL script in Supabase, some features may not work correctly.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <Navbar />
      <main className="pt-32 pb-20 container mx-auto px-6">
        <div className="flex justify-between items-start mb-10">
          <div>
            <h1 className="text-4xl font-serif font-bold text-church-deep-blue">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage your website content without coding.</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleLogout} variant="outline" className="border-church-red/30 text-church-red hover:bg-church-red/10">
              Logout
            </Button>
            <Button onClick={handleSaveSettings} className="bg-gradient-red text-white shadow-lg hover:shadow-xl transition-all gap-2" disabled={isDataLoading}>
              {isDataLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Settings
            </Button>
          </div>
        </div>

        <Tabs defaultValue="ministries" className="space-y-8">
          <TabsList className="bg-white/50 backdrop-blur-sm border border-border p-1 rounded-xl shadow-sm">
            <TabsTrigger value="ministries" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <LayoutDashboard className="w-4 h-4" />
              Ministries
            </TabsTrigger>
            <TabsTrigger value="leadership" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <Users className="w-4 h-4" />
              Leadership
            </TabsTrigger>
            <TabsTrigger value="about" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <Info className="w-4 h-4" />
              About Section
            </TabsTrigger>
            <TabsTrigger value="beliefs" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <BookOpen className="w-4 h-4" />
              Statement of Faith
            </TabsTrigger>
            <TabsTrigger value="events" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <Calendar className="w-4 h-4" />
              Events
            </TabsTrigger>
            <TabsTrigger value="sermons" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <Video className="w-4 h-4" />
              Sermons
            </TabsTrigger>
            <TabsTrigger value="design" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <ImageIcon className="w-4 h-4" />
              Page Design
            </TabsTrigger>
            <TabsTrigger value="contact" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <Phone className="w-4 h-4" />
              Contact & Bank
            </TabsTrigger>
            <TabsTrigger value="inbox" className="gap-2 rounded-lg data-[state=active]:bg-church-red data-[state=active]:text-white">
              <div className="relative">
                <MessageSquare className="w-4 h-4" />
                {prayerRequests.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                )}
              </div>
              Inbox
            </TabsTrigger>
          </TabsList>

          {/* Ministries Tab */}
          <TabsContent value="ministries" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {localContent.ministries.map((m, idx) => (
                <Card key={m.id} className="border-border/50 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                  <CardHeader className="bg-muted/30">
                    <CardTitle className="text-xl">{m.name}</CardTitle>
                    <CardDescription>Edit details for {m.name}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div className="space-y-2">
                      <Label>Ministry Name</Label>
                      <Input 
                        value={m.name} 
                        onChange={(e) => updateMinistry(idx, { name: e.target.value })}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea 
                        value={m.description} 
                        onChange={(e) => updateMinistry(idx, { description: e.target.value })}
                        rows={4}
                        className="bg-background resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Ministry Image / Photo</Label>
                      <FileUploader 
                        currentUrl={m.image} 
                        onUploadComplete={(url) => updateMinistry(idx, { image: url })}
                        label="Upload Ministry Image"
                        folder="ministries"
                      />
                    </div>
                    <Button 
                      onClick={() => saveMinistry(idx)} 
                      className="w-full mt-4 bg-church-deep-blue hover:bg-church-deep-blue/90 text-white gap-2"
                    >
                      <Save className="w-4 h-4" />
                      Update {m.name}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Leadership Tab */}
          <TabsContent value="leadership" className="space-y-6">
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <div>
                  <CardTitle>Leadership Team</CardTitle>
                  <CardDescription>Add, remove or edit leadership members.</CardDescription>
                </div>
                <Button onClick={async () => {
                  const { data, error } = await supabase.from('leaders').insert({ name: "New Leader", role: "Role", image: "" }).select().single();
                  if (data) await refreshContent();
                }} variant="outline" className="gap-2 border-church-gold/30 hover:bg-church-gold/10">
                  <Plus className="w-4 h-4" />
                  Add New Leader
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {localContent.leaders.map((leader, idx) => (
                    <div key={idx} className="p-4 border rounded-xl bg-muted/20 space-y-4 relative group">
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        className="absolute -top-2 -right-2 w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => leader.id && deleteLeader(leader.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <div className="space-y-2">
                        <Label>Name</Label>
                        <Input 
                          value={leader.name} 
                          onChange={(e) => updateLeader(idx, { name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Role</Label>
                        <Input 
                          value={leader.role} 
                          onChange={(e) => updateLeader(idx, { role: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Leader Photo</Label>
                        <FileUploader 
                          currentUrl={leader.image} 
                          onUploadComplete={(url) => updateLeader(idx, { image: url })}
                          label="Upload Photo"
                          folder="leaders"
                        />
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full mt-2 gap-2"
                        onClick={() => saveLeader(leader)}
                      >
                        <Save className="w-3 h-3" />
                        Save Changes
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about" className="space-y-6">
            <Card className="border-border/50 shadow-sm">
              <CardHeader>
                <CardTitle>History & Mission</CardTitle>
                <CardDescription>Update the church's story and core statements.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>History Text</Label>
                  <Textarea 
                    value={localContent.history} 
                    onChange={(e) => setLocalContent({ ...localContent, history: e.target.value })}
                    rows={8}
                    className="bg-background"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Our Vision</Label>
                    <Textarea 
                      value={localContent.vision} 
                      onChange={(e) => setLocalContent({ ...localContent, vision: e.target.value })}
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Our Mission</Label>
                    <Textarea 
                      value={localContent.mission} 
                      onChange={(e) => setLocalContent({ ...localContent, mission: e.target.value })}
                      rows={4}
                    />
                  </div>
                </div>
                <div className="space-y-4 pt-6 border-t border-border/50">
                  <h3 className="text-lg font-serif font-semibold">Home Page Welcome Text</h3>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <Label>Welcome Paragraph 1</Label>
                      <Textarea 
                        value={localContent.welcomeText1} 
                        onChange={(e) => setLocalContent({ ...localContent, welcomeText1: e.target.value })}
                        rows={3}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Welcome Paragraph 2</Label>
                      <Textarea 
                        value={localContent.welcomeText2} 
                        onChange={(e) => setLocalContent({ ...localContent, welcomeText2: e.target.value })}
                        rows={3}
                        className="bg-background"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Beliefs Tab */}
          <TabsContent value="beliefs" className="space-y-6">
             <Card className="border-border/50 shadow-sm">
              <CardHeader>
                <CardTitle>Statement of Faith</CardTitle>
                <CardDescription>Edit the core beliefs of the church.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {localContent.beliefs.map((belief, idx) => (
                  <div key={idx} className="flex gap-3 items-start group">
                    <div className="shrink-0 w-8 h-8 rounded-full bg-church-red/10 text-church-red flex items-center justify-center font-bold text-sm">
                      {idx + 1}
                    </div>
                    <Textarea 
                      value={belief} 
                      onChange={(e) => {
                        const newBeliefs = [...localContent.beliefs];
                        newBeliefs[idx] = e.target.value;
                        setLocalContent({ ...localContent, beliefs: newBeliefs });
                      }}
                      className="bg-background resize-none min-h-[80px]"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events" className="space-y-6">
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <div>
                  <CardTitle>Upcoming Events</CardTitle>
                  <CardDescription>Manage your church events and programs.</CardDescription>
                </div>
                <Button onClick={addEventDB} variant="outline" className="gap-2 border-church-gold/30 hover:bg-church-gold/10">
                  <Plus className="w-4 h-4" />
                  Add New Event
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  {localContent.events.map((event, idx) => (
                    <div key={event.id} className="p-6 border rounded-xl bg-muted/20 space-y-4 relative group">
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        className="absolute top-4 right-4 w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeEventDB(event.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Event Title</Label>
                          <Input value={event.title} onChange={(e) => updateEvent(idx, { title: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Date</Label>
                          <Input value={event.date} onChange={(e) => updateEvent(idx, { date: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Time</Label>
                          <Input value={event.time} onChange={(e) => updateEvent(idx, { time: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Location</Label>
                          <Input value={event.location} onChange={(e) => updateEvent(idx, { location: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Category</Label>
                          <Input value={event.category} onChange={(e) => updateEvent(idx, { category: e.target.value })} />
                        </div>
                        <div className="space-y-2 flex items-end">
                          <label className="flex items-center gap-2 cursor-pointer pb-2">
                            <input 
                              type="checkbox" 
                              checked={event.featured} 
                              onChange={(e) => updateEvent(idx, { featured: e.target.checked })}
                              className="w-4 h-4 accent-church-red"
                            />
                            <span className="text-sm font-medium">Featured Event</span>
                          </label>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={event.description} onChange={(e) => updateEvent(idx, { description: e.target.value })} rows={2} />
                      </div>
                      <Button onClick={() => saveEvent(event)} className="w-full gap-2">
                        <Save className="w-4 h-4" />
                        Update Event
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sermons Tab */}
          <TabsContent value="sermons" className="space-y-6">
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <div>
                  <CardTitle>Video Sermons</CardTitle>
                  <CardDescription>Add or edit your video sermon library.</CardDescription>
                </div>
                <Button onClick={addVideoSermonDB} variant="outline" className="gap-2 border-church-gold/30 hover:bg-church-gold/10">
                  <Plus className="w-4 h-4" />
                  Add Video Sermon
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {localContent.videoSermons.map((sermon, idx) => (
                    <div key={sermon.id} className="p-4 border rounded-xl bg-muted/20 space-y-4 relative group">
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        className="absolute top-4 right-4 w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => deleteSermon(sermon.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input value={sermon.title} onChange={(e) => updateVideoSermon(idx, { title: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Preacher</Label>
                            <Input value={sermon.preacher} onChange={(e) => updateVideoSermon(idx, { preacher: e.target.value })} />
                          </div>
                          <div className="space-y-2">
                            <Label>Duration</Label>
                            <Input value={sermon.duration} onChange={(e) => updateVideoSermon(idx, { duration: e.target.value })} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Sermon Video or Audio File</Label>
                          <FileUploader 
                            currentUrl={sermon.videoUrl} 
                            onUploadComplete={(url) => updateVideoSermon(idx, { videoUrl: url })}
                            label="Upload Media"
                            accept="video/*,audio/*"
                            folder="sermons/media"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Thumbnail Image</Label>
                          <FileUploader 
                            currentUrl={sermon.thumbnail} 
                            onUploadComplete={(url) => updateVideoSermon(idx, { thumbnail: url })}
                            label="Upload Thumbnail"
                            folder="sermons/thumbnails"
                          />
                        </div>
                      </div>
                      <Button 
                        onClick={() => saveSermon(sermon)} 
                        className="w-full gap-2 bg-church-deep-blue hover:bg-church-deep-blue/90"
                      >
                        <Save className="w-4 h-4" />
                        Update Sermon
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Design Tab */}
          <TabsContent value="design" className="space-y-6">
            <Card className="border-border/50 shadow-sm">
              <CardHeader>
                <CardTitle>Hero Section Images</CardTitle>
                <CardDescription>Update the background images for each page's header section.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label>Home Hero Image</Label>
                    <FileUploader 
                      currentUrl={localContent.heroImages.home} 
                      onUploadComplete={(url) => setLocalContent({ ...localContent, heroImages: { ...localContent.heroImages, home: url } })}
                      label="Upload Home Hero"
                      folder="hero"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>About Hero Image</Label>
                    <FileUploader 
                      currentUrl={localContent.heroImages.about} 
                      onUploadComplete={(url) => setLocalContent({ ...localContent, heroImages: { ...localContent.heroImages, about: url } })}
                      label="Upload About Hero"
                      folder="hero"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Ministries Hero Image</Label>
                    <FileUploader 
                      currentUrl={localContent.heroImages.ministries} 
                      onUploadComplete={(url) => setLocalContent({ ...localContent, heroImages: { ...localContent.heroImages, ministries: url } })}
                      label="Upload Ministries Hero"
                      folder="hero"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Events Hero Image</Label>
                    <FileUploader 
                      currentUrl={localContent.heroImages.events} 
                      onUploadComplete={(url) => setLocalContent({ ...localContent, heroImages: { ...localContent.heroImages, events: url } })}
                      label="Upload Events Hero"
                      folder="hero"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Sermons Hero Image</Label>
                    <FileUploader 
                      currentUrl={localContent.heroImages.sermons} 
                      onUploadComplete={(url) => setLocalContent({ ...localContent, heroImages: { ...localContent.heroImages, sermons: url } })}
                      label="Upload Sermons Hero"
                      folder="hero"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
 
          {/* Contact & Bank Tab */}
          <TabsContent value="contact" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-border/50 shadow-sm">
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>Update your phone numbers, email, and address.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Phone Number 1</Label>
                    <Input value={localContent.contactInfo.phone1} onChange={(e) => setLocalContent({ ...localContent, contactInfo: { ...localContent.contactInfo, phone1: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number 2</Label>
                    <Input value={localContent.contactInfo.phone2} onChange={(e) => setLocalContent({ ...localContent, contactInfo: { ...localContent.contactInfo, phone2: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Official Email</Label>
                    <Input value={localContent.contactInfo.email} onChange={(e) => setLocalContent({ ...localContent, contactInfo: { ...localContent.contactInfo, email: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Physical Address</Label>
                    <Input value={localContent.contactInfo.address} onChange={(e) => setLocalContent({ ...localContent, contactInfo: { ...localContent.contactInfo, address: e.target.value } })} />
                  </div>
                  <div className="pt-4 border-t border-border/50 space-y-4">
                    <h4 className="font-semibold text-sm">Service Times</h4>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <Label>Sunday Service</Label>
                        <Input value={localContent.contactInfo.serviceTimes.sunday} onChange={(e) => setLocalContent({ ...localContent, contactInfo: { ...localContent.contactInfo, serviceTimes: { ...localContent.contactInfo.serviceTimes, sunday: e.target.value } } })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Wednesday Service</Label>
                        <Input value={localContent.contactInfo.serviceTimes.wednesday} onChange={(e) => setLocalContent({ ...localContent, contactInfo: { ...localContent.contactInfo, serviceTimes: { ...localContent.contactInfo.serviceTimes, wednesday: e.target.value } } })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Friday Service</Label>
                        <Input value={localContent.contactInfo.serviceTimes.friday} onChange={(e) => setLocalContent({ ...localContent, contactInfo: { ...localContent.contactInfo, serviceTimes: { ...localContent.contactInfo.serviceTimes, friday: e.target.value } } })} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
 
              <Card className="border-border/50 shadow-sm">
                <CardHeader>
                  <CardTitle>Banking Details</CardTitle>
                  <CardDescription>Update details for bank transfers/giving.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Bank Name</Label>
                    <Input value={localContent.bankDetails.bankName} onChange={(e) => setLocalContent({ ...localContent, bankDetails: { ...localContent.bankDetails, bankName: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Name</Label>
                    <Input value={localContent.bankDetails.accountName} onChange={(e) => setLocalContent({ ...localContent, bankDetails: { ...localContent.bankDetails, accountName: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Number</Label>
                    <Input value={localContent.bankDetails.accountNumber} onChange={(e) => setLocalContent({ ...localContent, bankDetails: { ...localContent.bankDetails, accountNumber: e.target.value } })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Branch</Label>
                    <Input value={localContent.bankDetails.branch} onChange={(e) => setLocalContent({ ...localContent, bankDetails: { ...localContent.bankDetails, branch: e.target.value } })} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inbox" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Prayer Requests */}
              <Card className="border-border/50 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Prayer Requests</CardTitle>
                    <CardDescription>Inbound requests from the community.</CardDescription>
                  </div>
                  <div className="bg-church-red/10 text-church-red px-2 py-1 rounded text-xs font-bold">
                    {prayerRequests.length} Total
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {prayerRequests.length === 0 ? (
                    <p className="text-center text-muted-foreground py-10 italic">No prayer requests in the inbox.</p>
                  ) : (
                    prayerRequests.map((pr: any) => (
                      <div key={pr.id} className="p-4 border rounded-xl bg-muted/20 relative group">
                        <Button 
                          variant="destructive" size="icon" className="absolute top-2 right-2 w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => deletePrayerRequest(pr.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-bold text-sm text-church-deep-blue">{pr.name}</span>
                          <span className="text-[10px] text-muted-foreground">• {new Date(pr.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-foreground leading-relaxed">{pr.request}</p>
                        {pr.email && <p className="text-[10px] text-church-red mt-2">{pr.email}</p>}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Testimonies */}
              <Card className="border-border/50 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Testimonies</CardTitle>
                    <CardDescription>Manage and approve public testimonies.</CardDescription>
                  </div>
                  <div className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">
                    {testimonySubmissions.filter(t => !t.is_approved).length} Pending
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {testimonySubmissions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-10 italic">No testimonies submitted yet.</p>
                  ) : (
                    testimonySubmissions.map((t: any) => (
                      <div key={t.id} className={`p-4 border rounded-xl relative group ${t.is_approved ? 'bg-green-50/30 border-green-200' : 'bg-muted/20'}`}>
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant={t.is_approved ? "outline" : "default"} 
                            size="sm" 
                            className={`h-7 text-[10px] ${t.is_approved ? 'border-green-600 text-green-600' : 'bg-green-600 hover:bg-green-700'}`}
                            onClick={() => toggleTestimonyApproval(t.id, t.is_approved)}
                          >
                            {t.is_approved ? "Approved" : "Approve"}
                          </Button>
                          <Button 
                            variant="destructive" size="icon" className="w-7 h-7"
                            onClick={() => deleteTestimony(t.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-bold text-sm text-church-deep-blue">{t.name}</span>
                          <span className="text-[10px] text-muted-foreground">• {new Date(t.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-foreground leading-relaxed italic">"{t.testimony}"</p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
}
