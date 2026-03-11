import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Link, useLocation, useParams, useNavigate, NavLink as RouterNavLink } from "react-router-dom";
import { useState, createContext, useContext } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  ArrowRight, Shield, Clock, Smartphone, Sun, Menu, X, Mail, Phone, MapPin,
  Star, Users, IndianRupee, Calendar, CheckCircle, QrCode, Eye, EyeOff,
  ArrowLeft, Search, User, CalendarDays, History, CalendarPlus, List,
  LayoutDashboard, Building2, BarChart3
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import axios from "axios";

// ─── API ─────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE, headers: { "Content-Type": "application/json" } });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const authAPI = {
  login: (data: { email: string; password: string }) => api.post("/auth/login", data),
  register: (data: { name: string; email: string; phone: string; password: string }) => api.post("/auth/register", data),
};
export const templeAPI = { getAll: () => api.get("/temples"), getById: (id: string) => api.get(`/temples/${id}`) };
export const slotAPI = { getByTemple: (templeId: string) => api.get(`/slots/${templeId}`) };
export const bookingAPI = {
  create: (data: { slotId: string; devotees: number; totalAmount: number }) => api.post("/bookings", data),
  getByUser: (userId: string) => api.get(`/bookings/user/${userId}`),
};

// ─── AUTH CONTEXT ────────────────────────────────────────────────
type UserRole = "user" | "organizer" | "admin";
interface AuthUser { email: string; name: string; role: UserRole; }
interface AuthContextType { user: AuthUser | null; login: (user: AuthUser) => void; logout: () => void; }
const AuthContext = createContext<AuthContextType>({ user: null, login: () => {}, logout: () => {} });
function useAuth() { return useContext(AuthContext); }
function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem("darshanease_user");
    return stored ? JSON.parse(stored) : null;
  });
  const login = (u: AuthUser) => { setUser(u); localStorage.setItem("darshanease_user", JSON.stringify(u)); };
  const logout = () => { setUser(null); localStorage.removeItem("darshanease_user"); };
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

const temples = [
  { _id: "1", name: "Tirumala Tirupati Devasthanam", location: "Tirupati, Andhra Pradesh", timings: "6:00 AM - 9:00 PM", image: "/placeholder.svg", rating: 4.9, description: "One of the most visited temples in the world dedicated to Lord Venkateswara." },
  { _id: "2", name: "Varanasi Kashi Vishwanath", location: "Varanasi, Uttar Pradesh", timings: "4:00 AM - 11:00 PM", image: "/placeholder.svg", rating: 4.8, description: "One of the twelve Jyotirlingas, the holiest of Shiva temples." },
  { _id: "3", name: "Golden Temple", location: "Amritsar, Punjab", timings: "Open 24 Hours", image: "/placeholder.svg", rating: 4.9, description: "The holiest Gurdwara and spiritual center of Sikhism." },
  { _id: "4", name: "Jagannath Temple", location: "Puri, Odisha", timings: "5:00 AM - 10:00 PM", image: "/placeholder.svg", rating: 4.7, description: "Ancient temple dedicated to Lord Jagannath, part of Char Dham pilgrimage." },
  { _id: "5", name: "Meenakshi Temple", location: "Madurai, Tamil Nadu", timings: "5:00 AM - 12:30 PM, 4:00 PM - 9:30 PM", image: "/placeholder.svg", rating: 4.8, description: "Historic Hindu temple dedicated to Meenakshi, a form of Parvati." },
  { _id: "6", name: "Somnath Temple", location: "Veraval, Gujarat", timings: "6:00 AM - 9:00 PM", image: "/placeholder.svg", rating: 4.7, description: "First among the twelve Jyotirlinga shrines of Lord Shiva." },
];

const slots = [
  { _id: "s1", templeId: "1", date: "2026-03-10", startTime: "06:00 AM", endTime: "07:00 AM", availableSeats: 50, price: 300 },
  { _id: "s2", templeId: "1", date: "2026-03-10", startTime: "08:00 AM", endTime: "09:00 AM", availableSeats: 30, price: 500 },
  { _id: "s3", templeId: "1", date: "2026-03-10", startTime: "10:00 AM", endTime: "11:00 AM", availableSeats: 0, price: 300 },
  { _id: "s4", templeId: "1", date: "2026-03-11", startTime: "06:00 AM", endTime: "07:00 AM", availableSeats: 45, price: 300 },
  { _id: "s5", templeId: "1", date: "2026-03-11", startTime: "02:00 PM", endTime: "03:00 PM", availableSeats: 60, price: 200 },
];

const bookings = [
  { _id: "b1", templeName: "Tirumala Tirupati Devasthanam", slotDate: "2026-03-10", slotTime: "06:00 AM - 07:00 AM", devotees: 2, totalAmount: 600, status: "confirmed", bookingId: "DE-20260310-001" },
  { _id: "b2", templeName: "Golden Temple", slotDate: "2026-03-15", slotTime: "08:00 AM - 09:00 AM", devotees: 4, totalAmount: 0, status: "confirmed", bookingId: "DE-20260315-002" },
];

// ─── SVG Sun icon for temple card ────────────────────────────────
function SunSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

// ─── COMPONENTS ──────────────────────────────────────────────────

function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/temples", label: "Temples" },
    { to: "/dashboard", label: "Dashboard" },
    ...(user?.role === "admin" ? [{ to: "/admin", label: "Admin" }] : []),
  ];

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <Sun className="h-7 w-7 text-primary" />
          <span className="font-display text-xl font-bold text-foreground">
            Darshan<span className="text-primary">Ease</span>
          </span>
        </Link>
        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} className={`text-sm font-medium transition-colors hover:text-primary ${location.pathname === l.to ? "text-primary" : "text-muted-foreground"}`}>
              {l.label}
            </Link>
          ))}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Hi, <span className="font-medium text-foreground">{user.name}</span></span>
              <Badge variant="outline" className="text-xs capitalize">{user.role}</Badge>
              <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
            </div>
          ) : (
            <>
              <Link to="/login"><Button variant="outline" size="sm">Login</Button></Link>
              <Link to="/register"><Button size="sm" className="bg-gradient-saffron text-primary-foreground hover:opacity-90">Register</Button></Link>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="border-t bg-card px-4 pb-4 pt-2 md:hidden">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-foreground hover:text-primary">{l.label}</Link>
          ))}
          <div className="mt-3 flex gap-2">
            {user ? (
              <Button variant="outline" size="sm" className="w-full" onClick={() => { handleLogout(); setOpen(false); }}>Logout ({user.name})</Button>
            ) : (
              <>
                <Link to="/login" className="flex-1" onClick={() => setOpen(false)}><Button variant="outline" size="sm" className="w-full">Login</Button></Link>
                <Link to="/register" className="flex-1" onClick={() => setOpen(false)}><Button size="sm" className="w-full bg-gradient-saffron text-primary-foreground">Register</Button></Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sun className="h-6 w-6 text-primary" />
              <span className="font-display text-lg font-bold">DarshanEase</span>
            </div>
            <p className="text-sm text-muted-foreground">Book temple darshan slots online with ease. A seamless digital experience for devotees.</p>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold mb-4">Quick Links</h4>
            <div className="space-y-2">
              {[{ to: "/", label: "Home" }, { to: "/temples", label: "Temples" }, { to: "/dashboard", label: "Dashboard" }].map((l) => (
                <Link key={l.to} to={l.to} className="block text-sm text-muted-foreground hover:text-primary transition-colors">{l.label}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold mb-4">Support</h4>
            <div className="space-y-2 text-sm text-muted-foreground"><p>FAQs</p><p>Terms & Conditions</p><p>Privacy Policy</p></div>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold mb-4">Contact</h4>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> support@darshanease.com</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> +91 98765 43210</div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Mumbai, India</div>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">© 2026 DarshanEase. All rights reserved.</div>
      </div>
    </footer>
  );
}

interface SidebarLinkProps { to: string; icon: LucideIcon; label: string; }
function DashboardSidebar({ links, title }: { links: SidebarLinkProps[]; title: string }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-card lg:block">
      <div className="p-6"><h3 className="font-display text-lg font-semibold text-foreground">{title}</h3></div>
      <nav className="space-y-1 px-3 pb-6">
        {links.map((link) => (
          <RouterNavLink key={link.to} to={link.to} end className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
            <link.icon className="h-4 w-4" />{link.label}
          </RouterNavLink>
        ))}
      </nav>
    </aside>
  );
}

function TempleCard({ _id, name, location, timings, rating, description }: { _id: string; name: string; location: string; timings: string; image: string; rating: number; description: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="group overflow-hidden rounded-lg border bg-card shadow-card transition-all duration-300 hover:shadow-elevated">
      <div className="h-48 bg-gradient-saffron flex items-center justify-center"><SunSvg className="h-16 w-16 text-primary-foreground opacity-30" /></div>
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold leading-tight">{name}</h3>
          <div className="flex items-center gap-1 text-sm text-accent"><Star className="h-4 w-4 fill-current" /><span className="font-medium">{rating}</span></div>
        </div>
        <div className="mb-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" /> {location}</div>
        <div className="mb-3 flex items-center gap-1 text-sm text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {timings}</div>
        <p className="mb-4 text-sm text-muted-foreground line-clamp-2">{description}</p>
        <Link to={`/temples/${_id}/slots`}><Button className="w-full bg-gradient-saffron text-primary-foreground hover:opacity-90">View Slots</Button></Link>
      </div>
    </motion.div>
  );
}

function SlotCard({ _id, date, startTime, endTime, availableSeats, price, onBook }: { _id: string; date: string; startTime: string; endTime: string; availableSeats: number; price: number; onBook: (id: string) => void }) {
  const isFull = availableSeats === 0;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`rounded-lg border p-5 transition-all ${isFull ? "bg-muted opacity-60" : "bg-card shadow-card hover:shadow-elevated"}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="font-display text-base font-semibold">{date}</p>
          <div className="flex items-center gap-1 text-sm text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {startTime} – {endTime}</div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-sm"><Users className="h-3.5 w-3.5 text-primary" /><span className={isFull ? "text-destructive font-medium" : "text-muted-foreground"}>{isFull ? "Full" : `${availableSeats} seats`}</span></span>
            <span className="flex items-center gap-0.5 text-sm font-semibold text-primary"><IndianRupee className="h-3.5 w-3.5" />{price}</span>
          </div>
        </div>
        <Button disabled={isFull} onClick={() => onBook(_id)} className="bg-gradient-saffron text-primary-foreground hover:opacity-90 disabled:opacity-40">{isFull ? "Sold Out" : "Book Slot"}</Button>
      </div>
    </motion.div>
  );
}

function BookingCard({ bookingId, templeName, slotDate, slotTime, devotees, totalAmount, status }: { bookingId: string; templeName: string; slotDate: string; slotTime: string; devotees: number; totalAmount: number; status: string }) {
  return (
    <div className="rounded-lg border bg-card p-5 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-display text-base font-semibold">{templeName}</h4>
        <Badge variant={status === "confirmed" ? "default" : "secondary"} className="bg-gradient-saffron text-primary-foreground"><CheckCircle className="mr-1 h-3 w-3" /> {status}</Badge>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-primary" /> {slotDate}</div>
        <div className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-primary" /> {slotTime}</div>
        <div className="flex items-center gap-1"><Users className="h-3.5 w-3.5 text-primary" /> {devotees} devotees</div>
        <div className="flex items-center gap-1"><IndianRupee className="h-3.5 w-3.5 text-primary" /> ₹{totalAmount}</div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Booking ID: {bookingId}</p>
    </div>
  );
}

// ─── PAGES ───────────────────────────────────────────────────────

const features = [
  { icon: Clock, title: "Instant Booking", desc: "Book darshan slots in seconds with real-time availability." },
  { icon: Shield, title: "Secure & Verified", desc: "Verified temples with secure payment processing." },
  { icon: Smartphone, title: "Digital Tickets", desc: "QR-based tickets on your phone. No printouts needed." },
];

function IndexPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <section className="relative overflow-hidden bg-gradient-hero py-24 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <h1 className="font-display text-4xl font-bold leading-tight text-primary-foreground md:text-6xl">Book Temple Darshan<br /><span className="text-gradient-saffron">With Ease</span></h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-primary-foreground/70">Skip the queues. Browse sacred temples across India, check available timings, and book your darshan slot digitally.</p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link to="/temples"><Button size="lg" className="bg-gradient-saffron text-primary-foreground hover:opacity-90 gap-2 px-8">Book Darshan <ArrowRight className="h-4 w-4" /></Button></Link>
              <Link to="/register"><Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">Create Account</Button></Link>
            </div>
          </motion.div>
        </div>
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -top-20 -left-20 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
      </section>
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-3">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="rounded-lg border bg-card p-6 text-center shadow-card">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10"><f.icon className="h-6 w-6 text-primary" /></div>
                <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-temple-cream py-16">
        <div className="container mx-auto px-4">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold">Featured Temples</h2>
            <p className="mt-2 text-muted-foreground">Explore the most visited sacred places across India</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {temples.slice(0, 3).map((t) => (<TempleCard key={t._id} {...t} />))}
          </div>
          <div className="mt-8 text-center">
            <Link to="/temples"><Button variant="outline" className="gap-2">View All Temples <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast({ title: "Validation Error", description: "Please fill all fields.", variant: "destructive" }); return; }
    setLoading(true);
    setTimeout(() => {
      const name = email.split("@")[0];
      login({ email, name, role });
      toast({ title: "Welcome back!", description: `Logged in as ${role}.` });
      navigate(role === "admin" ? "/admin" : "/dashboard");
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-lg border bg-card p-8 shadow-card">
          <div className="mb-6 text-center">
            <Sun className="mx-auto h-10 w-10 text-primary" />
            <h1 className="mt-3 font-display text-2xl font-bold">Welcome Back</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to your DarshanEase account</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label htmlFor="email">Email</Label><Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPw ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </div>
            <div>
              <Label>Login as</Label>
              <div className="mt-1.5 flex gap-2">
                {(["user", "organizer", "admin"] as UserRole[]).map((r) => (
                  <Button key={r} type="button" size="sm" variant={role === r ? "default" : "outline"} className={`flex-1 capitalize ${role === r ? "bg-gradient-saffron text-primary-foreground" : ""}`} onClick={() => setRole(r)}>{r}</Button>
                ))}
              </div>
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-saffron text-primary-foreground hover:opacity-90">{loading ? "Signing in…" : "Sign In"}</Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">Don't have an account?{" "}<Link to="/register" className="font-medium text-primary hover:underline">Register</Link></p>
        </div>
      </div>
    </div>
  );
}

function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v)) { toast({ title: "Validation Error", description: "Please fill all fields.", variant: "destructive" }); return; }
    if (form.password !== form.confirmPassword) { toast({ title: "Password Mismatch", description: "Passwords do not match.", variant: "destructive" }); return; }
    setLoading(true);
    setTimeout(() => { toast({ title: "Account Created!", description: "You can now login." }); navigate("/login"); setLoading(false); }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-lg border bg-card p-8 shadow-card">
          <div className="mb-6 text-center">
            <Sun className="mx-auto h-10 w-10 text-primary" />
            <h1 className="mt-3 font-display text-2xl font-bold">Create Account</h1>
            <p className="mt-1 text-sm text-muted-foreground">Join DarshanEase today</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label>Full Name</Label><Input placeholder="Your name" value={form.name} onChange={update("name")} /></div>
            <div><Label>Email</Label><Input type="email" placeholder="you@example.com" value={form.email} onChange={update("email")} /></div>
            <div><Label>Phone</Label><Input type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={update("phone")} /></div>
            <div><Label>Password</Label>
              <div className="relative">
                <Input type={showPw ? "text" : "password"} placeholder="••••••••" value={form.password} onChange={update("password")} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </div>
            <div><Label>Confirm Password</Label><Input type="password" placeholder="••••••••" value={form.confirmPassword} onChange={update("confirmPassword")} /></div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-saffron text-primary-foreground hover:opacity-90">{loading ? "Creating…" : "Create Account"}</Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account?{" "}<Link to="/login" className="font-medium text-primary hover:underline">Sign In</Link></p>
        </div>
      </div>
    </div>
  );
}

function TemplesPage() {
  const [search, setSearch] = useState("");
  const filtered = temples.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.location.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="container mx-auto px-4">
          <div className="mb-8"><h1 className="font-display text-3xl font-bold">All Temples</h1><p className="mt-1 text-muted-foreground">Browse and book darshan at sacred temples across India</p></div>
          <div className="relative mb-8 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search temples or locations…" className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((t) => (<TempleCard key={t._id} {...t} />))}</div>
          {filtered.length === 0 && <p className="mt-12 text-center text-muted-foreground">No temples found matching your search.</p>}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function DarshanSlotsPage() {
  const { templeId } = useParams();
  const navigate = useNavigate();
  const temple = temples.find((t) => t._id === templeId);
  const templeSlots = slots.filter((s) => s.templeId === templeId);
  const handleBook = (slotId: string) => navigate(`/booking/${slotId}`);

  if (!temple) return (<div className="min-h-screen flex flex-col"><Navbar /><div className="flex flex-1 items-center justify-center"><p className="text-muted-foreground">Temple not found.</p></div></div>);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="container mx-auto px-4">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-1 text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Back</Button>
          <div className="mb-8 rounded-lg border bg-card p-6 shadow-card">
            <h1 className="font-display text-2xl font-bold">{temple.name}</h1>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-primary" /> {temple.location}</span>
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-primary" /> {temple.timings}</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{temple.description}</p>
          </div>
          <h2 className="font-display text-xl font-semibold mb-4">Available Darshan Slots</h2>
          {templeSlots.length > 0 ? (
            <div className="space-y-4">{templeSlots.map((s) => (<SlotCard key={s._id} {...s} onBook={handleBook} />))}</div>
          ) : (<p className="text-muted-foreground">No slots available for this temple currently.</p>)}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function BookingPage() {
  const { slotId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const slot = slots.find((s) => s._id === slotId);
  const temple = slot ? temples.find((t) => t._id === slot.templeId) : null;
  const [devotees, setDevotees] = useState(1);
  const [loading, setLoading] = useState(false);

  if (!slot || !temple) return (<div className="min-h-screen flex flex-col"><Navbar /><div className="flex flex-1 items-center justify-center"><p className="text-muted-foreground">Slot not found.</p></div></div>);

  const total = devotees * slot.price;
  const handleConfirm = () => {
    if (devotees < 1 || devotees > slot.availableSeats) { toast({ title: "Invalid", description: `Enter 1–${slot.availableSeats} devotees.`, variant: "destructive" }); return; }
    setLoading(true);
    setTimeout(() => { navigate("/booking/confirmation", { state: { bookingId: `DE-${Date.now()}`, templeName: temple.name, date: slot.date, time: `${slot.startTime} – ${slot.endTime}`, devotees, totalAmount: total } }); setLoading(false); }, 800);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="container mx-auto max-w-lg px-4">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-1 text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Back</Button>
          <div className="rounded-lg border bg-card p-6 shadow-card">
            <h1 className="font-display text-2xl font-bold mb-4">Book Darshan</h1>
            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between"><span className="text-muted-foreground">Temple</span><span className="font-medium">{temple.name}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Date</span><span>{slot.date}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Time</span><span>{slot.startTime} – {slot.endTime}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><IndianRupee className="h-3.5 w-3.5" /> Price/person</span><span>₹{slot.price}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Available</span><span>{slot.availableSeats} seats</span></div>
            </div>
            <div className="mb-6"><Label>Number of Devotees</Label><Input type="number" min={1} max={slot.availableSeats} value={devotees} onChange={(e) => setDevotees(Number(e.target.value))} className="mt-1" /></div>
            <div className="mb-6 rounded-md bg-secondary p-4 text-center"><p className="text-sm text-muted-foreground">Total Amount</p><p className="font-display text-3xl font-bold text-primary">₹{total}</p></div>
            <Button onClick={handleConfirm} disabled={loading} className="w-full bg-gradient-saffron text-primary-foreground hover:opacity-90">{loading ? "Confirming…" : "Confirm Booking"}</Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function BookingConfirmationPage() {
  const { state } = useLocation();
  if (!state) return (<div className="min-h-screen flex flex-col"><Navbar /><div className="flex flex-1 items-center justify-center"><p className="text-muted-foreground">No booking data found.</p></div></div>);
  const { bookingId, templeName, date, time, devotees, totalAmount } = state as { bookingId: string; templeName: string; date: string; time: string; devotees: number; totalAmount: number };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="container mx-auto max-w-lg px-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-lg border bg-card p-8 shadow-elevated text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10"><CheckCircle className="h-8 w-8 text-primary" /></div>
            <h1 className="font-display text-2xl font-bold">Booking Confirmed!</h1>
            <p className="mt-1 text-sm text-muted-foreground">Your darshan has been successfully booked.</p>
            <div className="mt-6 rounded-lg border-2 border-dashed border-primary/30 bg-secondary p-6">
              <h3 className="font-display text-lg font-semibold">{templeName}</h3>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-left">
                <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-primary" /><span>{date}</span></div>
                <div className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-primary" /><span>{time}</span></div>
                <div className="flex items-center gap-1.5"><Users className="h-4 w-4 text-primary" /><span>{devotees} devotees</span></div>
                <div className="flex items-center gap-1.5"><IndianRupee className="h-4 w-4 text-primary" /><span>₹{totalAmount}</span></div>
              </div>
              <div className="mx-auto mt-5 flex h-28 w-28 items-center justify-center rounded-lg bg-card border"><QrCode className="h-16 w-16 text-muted-foreground/40" /></div>
              <p className="mt-2 text-xs text-muted-foreground">Booking ID: {bookingId}</p>
            </div>
            <div className="mt-6 flex gap-3">
              <Link to="/dashboard" className="flex-1"><Button variant="outline" className="w-full">My Bookings</Button></Link>
              <Link to="/temples" className="flex-1"><Button className="w-full bg-gradient-saffron text-primary-foreground hover:opacity-90">Book Another</Button></Link>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function UserDashboardPage() {
  const sidebarLinks = [
    { to: "/dashboard", icon: User, label: "Profile" },
    { to: "/dashboard/bookings", icon: CalendarDays, label: "Upcoming" },
    { to: "/dashboard/history", icon: History, label: "History" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <DashboardSidebar links={sidebarLinks} title="My Dashboard" />
        <main className="flex-1 p-6 md:p-10">
          <h1 className="font-display text-2xl font-bold mb-2">Welcome, Devotee!</h1>
          <p className="text-muted-foreground mb-8">Manage your profile and bookings.</p>
          <div className="mb-8 rounded-lg border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-semibold mb-4">Profile Details</h2>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div><span className="text-muted-foreground">Name:</span> <span className="font-medium">Arjun Sharma</span></div>
              <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">arjun@example.com</span></div>
              <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">+91 98765 43210</span></div>
              <div><span className="text-muted-foreground">Member Since:</span> <span className="font-medium">Jan 2026</span></div>
            </div>
          </div>
          <h2 className="font-display text-lg font-semibold mb-4">Your Bookings</h2>
          <div className="grid gap-4 md:grid-cols-2">{bookings.map((b) => (<BookingCard key={b._id} {...b} />))}</div>
        </main>
      </div>
      <Footer />
    </div>
  );
}

function OrganizerDashboardPage() {
  const sidebarLinks = [
    { to: "/organizer", icon: CalendarPlus, label: "Add Slots" },
    { to: "/organizer/manage", icon: List, label: "Manage Slots" },
    { to: "/organizer/bookings", icon: Eye, label: "View Bookings" },
  ];
  const [newSlot, setNewSlot] = useState({ date: "", startTime: "", endTime: "", seats: "", price: "" });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <DashboardSidebar links={sidebarLinks} title="Organizer Panel" />
        <main className="flex-1 p-6 md:p-10">
          <h1 className="font-display text-2xl font-bold mb-2">Organizer Dashboard</h1>
          <p className="text-muted-foreground mb-8">Manage darshan slots and view bookings.</p>
          <div className="mb-8 rounded-lg border bg-card p-6 shadow-card">
            <h2 className="font-display text-lg font-semibold mb-4">Add New Darshan Slot</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Date</Label><Input type="date" value={newSlot.date} onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })} /></div>
              <div><Label>Start Time</Label><Input type="time" value={newSlot.startTime} onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })} /></div>
              <div><Label>End Time</Label><Input type="time" value={newSlot.endTime} onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })} /></div>
              <div><Label>Available Seats</Label><Input type="number" value={newSlot.seats} onChange={(e) => setNewSlot({ ...newSlot, seats: e.target.value })} /></div>
              <div><Label>Price (₹)</Label><Input type="number" value={newSlot.price} onChange={(e) => setNewSlot({ ...newSlot, price: e.target.value })} /></div>
            </div>
            <Button className="mt-4 bg-gradient-saffron text-primary-foreground hover:opacity-90">Add Slot</Button>
          </div>
          <h2 className="font-display text-lg font-semibold mb-4">Current Slots</h2>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-secondary"><tr><th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Time</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Seats</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Price</th></tr></thead>
              <tbody>{slots.map((s) => (<tr key={s._id} className="border-t"><td className="px-4 py-3">{s.date}</td><td className="px-4 py-3">{s.startTime} – {s.endTime}</td><td className="px-4 py-3">{s.availableSeats}</td><td className="px-4 py-3">₹{s.price}</td></tr>))}</tbody>
            </table>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}

function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [templeList, setTempleList] = useState([...temples]);
  const [slotList, setSlotList] = useState([...slots]);
  const [bookingList, setBookingList] = useState([...bookings]);
  const [userList] = useState([
    { _id: "u1", name: "Rajesh Kumar", email: "rajesh@email.com", phone: "9876543210", role: "devotee", status: "active" },
    { _id: "u2", name: "Priya Sharma", email: "priya@email.com", phone: "9123456789", role: "devotee", status: "active" },
    { _id: "u3", name: "Vikram Singh", email: "vikram@email.com", phone: "9988776655", role: "organizer", status: "active" },
    { _id: "u4", name: "Anita Patel", email: "anita@email.com", phone: "9871234560", role: "devotee", status: "suspended" },
  ]);
  const { toast } = useToast();

  // Temple form
  const [templeForm, setTempleForm] = useState({ name: "", location: "", timings: "", rating: "", description: "" });
  const [editingTemple, setEditingTemple] = useState<string | null>(null);

  // Slot form
  const [slotForm, setSlotForm] = useState({ templeId: "", date: "", startTime: "", endTime: "", seats: "", price: "" });
  const [editingSlot, setEditingSlot] = useState<string | null>(null);

  const stats = [
    { label: "Total Temples", value: templeList.length, icon: Building2 },
    { label: "Total Bookings", value: bookingList.length, icon: CalendarDays },
    { label: "Total Users", value: userList.length, icon: Users },
    { label: "Revenue", value: `₹${bookingList.reduce((s, b) => s + b.totalAmount, 0).toLocaleString()}`, icon: BarChart3 },
  ];

  const handleAddTemple = () => {
    if (!templeForm.name || !templeForm.location) { toast({ title: "Error", description: "Name and location required.", variant: "destructive" }); return; }
    if (editingTemple) {
      setTempleList(templeList.map(t => t._id === editingTemple ? { ...t, ...templeForm, rating: parseFloat(templeForm.rating) || t.rating } : t));
      setEditingTemple(null);
      toast({ title: "Temple Updated" });
    } else {
      setTempleList([...templeList, { _id: `t${Date.now()}`, name: templeForm.name, location: templeForm.location, timings: templeForm.timings, image: "/placeholder.svg", rating: parseFloat(templeForm.rating) || 4.5, description: templeForm.description }]);
      toast({ title: "Temple Added" });
    }
    setTempleForm({ name: "", location: "", timings: "", rating: "", description: "" });
  };

  const handleEditTemple = (t: typeof templeList[0]) => {
    setEditingTemple(t._id);
    setTempleForm({ name: t.name, location: t.location, timings: t.timings, rating: String(t.rating), description: t.description });
    setActiveTab("temples");
  };

  const handleDeleteTemple = (id: string) => {
    setTempleList(templeList.filter(t => t._id !== id));
    toast({ title: "Temple Deleted" });
  };

  const handleAddSlot = () => {
    if (!slotForm.templeId || !slotForm.date || !slotForm.startTime || !slotForm.endTime) { toast({ title: "Error", description: "All fields required.", variant: "destructive" }); return; }
    if (editingSlot) {
      setSlotList(slotList.map(s => s._id === editingSlot ? { ...s, templeId: slotForm.templeId, date: slotForm.date, startTime: slotForm.startTime, endTime: slotForm.endTime, availableSeats: parseInt(slotForm.seats) || 0, price: parseInt(slotForm.price) || 0 } : s));
      setEditingSlot(null);
      toast({ title: "Slot Updated" });
    } else {
      setSlotList([...slotList, { _id: `s${Date.now()}`, templeId: slotForm.templeId, date: slotForm.date, startTime: slotForm.startTime, endTime: slotForm.endTime, availableSeats: parseInt(slotForm.seats) || 0, price: parseInt(slotForm.price) || 0 }]);
      toast({ title: "Slot Added" });
    }
    setSlotForm({ templeId: "", date: "", startTime: "", endTime: "", seats: "", price: "" });
  };

  const handleEditSlot = (s: typeof slotList[0]) => {
    setEditingSlot(s._id);
    setSlotForm({ templeId: s.templeId, date: s.date, startTime: s.startTime, endTime: s.endTime, seats: String(s.availableSeats), price: String(s.price) });
    setActiveTab("slots");
  };

  const handleDeleteSlot = (id: string) => { setSlotList(slotList.filter(s => s._id !== id)); toast({ title: "Slot Deleted" }); };
  const handleDeleteBooking = (id: string) => { setBookingList(bookingList.filter(b => b._id !== id)); toast({ title: "Booking Cancelled" }); };

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "temples", label: "Temples", icon: Building2 },
    { id: "slots", label: "Slots", icon: Calendar },
    { id: "bookings", label: "Bookings", icon: CalendarDays },
    { id: "users", label: "Users", icon: Users },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden w-64 border-r bg-card md:block">
          <div className="p-4 border-b"><h2 className="font-display text-lg font-bold flex items-center gap-2"><Shield className="h-5 w-5 text-primary" /> Admin Panel</h2></div>
          <nav className="p-3 space-y-1">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${activeTab === t.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                <t.icon className="h-4 w-4" />{t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Mobile tabs */}
        <main className="flex-1 p-4 md:p-8">
          <div className="flex gap-2 overflow-x-auto mb-6 md:hidden pb-2">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${activeTab === t.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                <t.icon className="h-3 w-3" />{t.label}
              </button>
            ))}
          </div>

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div>
              <h1 className="font-display text-2xl font-bold mb-1">Admin Dashboard</h1>
              <p className="text-muted-foreground mb-6">Full control over DarshanEase platform.</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                {stats.map(s => (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border bg-card p-5 shadow-card">
                    <div className="flex items-center justify-between">
                      <div><p className="text-sm text-muted-foreground">{s.label}</p><p className="mt-1 font-display text-2xl font-bold">{s.value}</p></div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10"><s.icon className="h-5 w-5 text-primary" /></div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-lg border bg-card p-5 shadow-card">
                  <h3 className="font-display font-semibold mb-3">Recent Bookings</h3>
                  {bookingList.slice(0, 5).map(b => (
                    <div key={b._id} className="flex items-center justify-between border-b py-2.5 last:border-0">
                      <div><p className="text-sm font-medium">{b.templeName}</p><p className="text-xs text-muted-foreground">{b.slotDate} • {b.slotTime}</p></div>
                      <Badge className="bg-primary/10 text-primary">{b.status}</Badge>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border bg-card p-5 shadow-card">
                  <h3 className="font-display font-semibold mb-3">Quick Actions</h3>
                  <div className="grid gap-2">
                    <Button onClick={() => setActiveTab("temples")} variant="outline" className="justify-start gap-2"><Building2 className="h-4 w-4" /> Manage Temples</Button>
                    <Button onClick={() => setActiveTab("slots")} variant="outline" className="justify-start gap-2"><Calendar className="h-4 w-4" /> Schedule Slots</Button>
                    <Button onClick={() => setActiveTab("bookings")} variant="outline" className="justify-start gap-2"><CalendarDays className="h-4 w-4" /> View Bookings</Button>
                    <Button onClick={() => setActiveTab("users")} variant="outline" className="justify-start gap-2"><Users className="h-4 w-4" /> Manage Users</Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TEMPLES */}
          {activeTab === "temples" && (
            <div>
              <h1 className="font-display text-2xl font-bold mb-6">Manage Temples</h1>
              <div className="rounded-lg border bg-card p-6 shadow-card mb-6">
                <h2 className="font-display text-lg font-semibold mb-4">{editingTemple ? "Edit Temple" : "Add New Temple"}</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><Label>Temple Name</Label><Input placeholder="Enter temple name" value={templeForm.name} onChange={e => setTempleForm({ ...templeForm, name: e.target.value })} /></div>
                  <div><Label>Location</Label><Input placeholder="City, State" value={templeForm.location} onChange={e => setTempleForm({ ...templeForm, location: e.target.value })} /></div>
                  <div><Label>Timings</Label><Input placeholder="6:00 AM - 9:00 PM" value={templeForm.timings} onChange={e => setTempleForm({ ...templeForm, timings: e.target.value })} /></div>
                  <div><Label>Rating</Label><Input type="number" step="0.1" placeholder="4.5" value={templeForm.rating} onChange={e => setTempleForm({ ...templeForm, rating: e.target.value })} /></div>
                  <div className="sm:col-span-2"><Label>Description</Label><Input placeholder="Short description" value={templeForm.description} onChange={e => setTempleForm({ ...templeForm, description: e.target.value })} /></div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button onClick={handleAddTemple} className="bg-gradient-saffron text-primary-foreground hover:opacity-90">{editingTemple ? "Update Temple" : "Add Temple"}</Button>
                  {editingTemple && <Button variant="outline" onClick={() => { setEditingTemple(null); setTempleForm({ name: "", location: "", timings: "", rating: "", description: "" }); }}>Cancel</Button>}
                </div>
              </div>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary"><tr><th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Location</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Timings</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Rating</th><th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th></tr></thead>
                  <tbody>{templeList.map(t => (
                    <tr key={t._id} className="border-t">
                      <td className="px-4 py-3 font-medium">{t.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.location}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.timings}</td>
                      <td className="px-4 py-3">{t.rating}</td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditTemple(t)}>Edit</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteTemple(t._id)}>Delete</Button>
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}

          {/* SLOTS */}
          {activeTab === "slots" && (
            <div>
              <h1 className="font-display text-2xl font-bold mb-6">Schedule & Manage Slots</h1>
              <div className="rounded-lg border bg-card p-6 shadow-card mb-6">
                <h2 className="font-display text-lg font-semibold mb-4">{editingSlot ? "Edit Slot" : "Add New Slot"}</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <Label>Temple</Label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={slotForm.templeId} onChange={e => setSlotForm({ ...slotForm, templeId: e.target.value })}>
                      <option value="">Select temple</option>
                      {templeList.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div><Label>Date</Label><Input type="date" value={slotForm.date} onChange={e => setSlotForm({ ...slotForm, date: e.target.value })} /></div>
                  <div><Label>Start Time</Label><Input type="time" value={slotForm.startTime} onChange={e => setSlotForm({ ...slotForm, startTime: e.target.value })} /></div>
                  <div><Label>End Time</Label><Input type="time" value={slotForm.endTime} onChange={e => setSlotForm({ ...slotForm, endTime: e.target.value })} /></div>
                  <div><Label>Available Seats</Label><Input type="number" placeholder="50" value={slotForm.seats} onChange={e => setSlotForm({ ...slotForm, seats: e.target.value })} /></div>
                  <div><Label>Price (₹)</Label><Input type="number" placeholder="300" value={slotForm.price} onChange={e => setSlotForm({ ...slotForm, price: e.target.value })} /></div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button onClick={handleAddSlot} className="bg-gradient-saffron text-primary-foreground hover:opacity-90">{editingSlot ? "Update Slot" : "Add Slot"}</Button>
                  {editingSlot && <Button variant="outline" onClick={() => { setEditingSlot(null); setSlotForm({ templeId: "", date: "", startTime: "", endTime: "", seats: "", price: "" }); }}>Cancel</Button>}
                </div>
              </div>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary"><tr><th className="px-4 py-3 text-left font-medium text-muted-foreground">Temple</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Time</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Seats</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Price</th><th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th></tr></thead>
                  <tbody>{slotList.map(s => {
                    const temple = templeList.find(t => t._id === s.templeId);
                    return (
                      <tr key={s._id} className="border-t">
                        <td className="px-4 py-3 font-medium">{temple?.name || "Unknown"}</td>
                        <td className="px-4 py-3">{s.date}</td>
                        <td className="px-4 py-3">{s.startTime} – {s.endTime}</td>
                        <td className="px-4 py-3">{s.availableSeats}</td>
                        <td className="px-4 py-3">₹{s.price}</td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <Button size="sm" variant="outline" onClick={() => handleEditSlot(s)}>Edit</Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteSlot(s._id)}>Delete</Button>
                        </td>
                      </tr>
                    );
                  })}</tbody>
                </table>
              </div>
            </div>
          )}

          {/* BOOKINGS */}
          {activeTab === "bookings" && (
            <div>
              <h1 className="font-display text-2xl font-bold mb-6">Manage Bookings</h1>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary"><tr><th className="px-4 py-3 text-left font-medium text-muted-foreground">Booking ID</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Temple</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Time</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Devotees</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Amount</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th><th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th></tr></thead>
                  <tbody>{bookingList.map(b => (
                    <tr key={b._id} className="border-t">
                      <td className="px-4 py-3 font-medium">{b.bookingId}</td>
                      <td className="px-4 py-3">{b.templeName}</td>
                      <td className="px-4 py-3">{b.slotDate}</td>
                      <td className="px-4 py-3">{b.slotTime}</td>
                      <td className="px-4 py-3">{b.devotees}</td>
                      <td className="px-4 py-3">₹{b.totalAmount}</td>
                      <td className="px-4 py-3"><Badge className="bg-primary/10 text-primary capitalize">{b.status}</Badge></td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteBooking(b._id)}>Cancel</Button>
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}

          {/* USERS */}
          {activeTab === "users" && (
            <div>
              <h1 className="font-display text-2xl font-bold mb-6">Manage Users</h1>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary"><tr><th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Phone</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Role</th><th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th></tr></thead>
                  <tbody>{userList.map(u => (
                    <tr key={u._id} className="border-t">
                      <td className="px-4 py-3 font-medium">{u.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.phone}</td>
                      <td className="px-4 py-3 capitalize"><Badge variant="outline">{u.role}</Badge></td>
                      <td className="px-4 py-3"><Badge className={u.status === "active" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}>{u.status}</Badge></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}

          {/* ANALYTICS */}
          {activeTab === "analytics" && (
            <div>
              <h1 className="font-display text-2xl font-bold mb-6">Analytics Overview</h1>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                {stats.map(s => (
                  <div key={s.label} className="rounded-lg border bg-card p-5 shadow-card">
                    <div className="flex items-center justify-between">
                      <div><p className="text-sm text-muted-foreground">{s.label}</p><p className="mt-1 font-display text-2xl font-bold">{s.value}</p></div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10"><s.icon className="h-5 w-5 text-primary" /></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-lg border bg-card p-6 shadow-card">
                  <h3 className="font-display font-semibold mb-4">Bookings by Temple</h3>
                  {templeList.slice(0, 4).map((t, i) => (
                    <div key={t._id} className="mb-3">
                      <div className="flex justify-between text-sm mb-1"><span>{t.name}</span><span className="text-muted-foreground">{[42, 38, 27, 19][i]} bookings</span></div>
                      <div className="h-2 rounded-full bg-secondary"><div className="h-2 rounded-full bg-gradient-saffron" style={{ width: `${[100, 90, 64, 45][i]}%` }} /></div>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border bg-card p-6 shadow-card">
                  <h3 className="font-display font-semibold mb-4">Monthly Revenue</h3>
                  {["January", "February", "March"].map((m, i) => (
                    <div key={m} className="mb-3">
                      <div className="flex justify-between text-sm mb-1"><span>{m}</span><span className="text-muted-foreground">₹{["1.2L", "1.5L", "1.5L"][i]}</span></div>
                      <div className="h-2 rounded-full bg-secondary"><div className="h-2 rounded-full bg-gradient-saffron" style={{ width: `${[57, 71, 72][i]}%` }} /></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="text-primary underline hover:text-primary/90">Return to Home</a>
      </div>
    </div>
  );
}

// ─── PROTECTED ROUTE ─────────────────────────────────────────────
function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole: UserRole }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background gap-4">
        <Shield className="h-12 w-12 text-muted-foreground" />
        <h2 className="font-display text-xl font-bold">Access Denied</h2>
        <p className="text-muted-foreground">Please login as {requiredRole} to access this page.</p>
        <Button onClick={() => navigate("/login")} className="bg-gradient-saffron text-primary-foreground">Go to Login</Button>
      </div>
    );
  }
  if (user.role !== requiredRole) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background gap-4">
        <Shield className="h-12 w-12 text-destructive" />
        <h2 className="font-display text-xl font-bold">Unauthorized</h2>
        <p className="text-muted-foreground">You don't have {requiredRole} privileges.</p>
        <Button onClick={() => navigate("/")} variant="outline">Go Home</Button>
      </div>
    );
  }
  return <>{children}</>;
}

// ─── APP ─────────────────────────────────────────────────────────
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<IndexPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/temples" element={<TemplesPage />} />
            <Route path="/temples/:templeId/slots" element={<DarshanSlotsPage />} />
            <Route path="/booking/:slotId" element={<BookingPage />} />
            <Route path="/booking/confirmation" element={<BookingConfirmationPage />} />
            <Route path="/dashboard" element={<UserDashboardPage />} />
            <Route path="/organizer" element={<OrganizerDashboardPage />} />
            <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
