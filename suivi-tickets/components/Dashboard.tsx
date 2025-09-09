"use client";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const SLA_LIMIT_DAYS = 3;
  const [qualifications, setQualifications] = useState(["Lenteur de connexion","Micro coupure de connexion","Problème voix/data"]);
  const [tickets, setTickets] = useState([
    { id: 1, title: "Problème de connexion", agent: "Alice", status: "En cours", priority: "Haute", qualification: "Lenteur de connexion", date: "2025-09-01", client: "Client A" },
    { id: 2, title: "Erreur de facturation", agent: "Bob", status: "Nouveau", priority: "Urgente", qualification: "Micro coupure de connexion", date: "2025-09-02", client: "Client B" },
    { id: 3, title: "Mot de passe oublié", agent: "Alice", status: "Résolu", priority: "Moyenne", qualification: "Problème voix/data", date: "2025-09-03", client: "Client C" },
    { id: 4, title: "Bug application mobile", agent: "Charlie", status: "En cours", priority: "Haute", qualification: "Lenteur de connexion", date: "2025-09-04", client: "Client D" },
  ]);
  const [newTicket, setNewTicket] = useState({ title: "", agent: "", status: "Nouveau", priority: "Moyenne", qualification: "", client: "" });
  const [newQualification, setNewQualification] = useState("");
  const [search, setSearch] = useState("");

  const computeSLA = (date) => {
    const now = new Date();
    const received = new Date(date);
    const diffDays = Math.floor((now - received) / (1000*60*60*24));
    return diffDays > SLA_LIMIT_DAYS ? "En retard" : "Dans le délai";
  };

  const handleAddTicket = () => {
    if (!newTicket.title || !newTicket.agent || !newTicket.qualification || !newTicket.client) return;
    setTickets([...tickets, { id: Date.now(), ...newTicket, date: new Date().toISOString().split("T")[0] }]);
    setNewTicket({ title: "", agent: "", status: "Nouveau", priority: "Moyenne", qualification: "", client: "" });
  };

  const handleStatusChange = (id, newStatus) => {
    setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const handleQualificationAdd = () => {
    if (!newQualification) return;
    setQualifications([...qualifications, newQualification]);
    setNewQualification("");
  };

  const stats = Object.values(tickets.reduce((acc,t) => { acc[t.agent] = acc[t.agent]||{ name:t.agent, tickets:0 }; acc[t.agent].tickets++; return acc; },{}));
  const qualificationStats = Object.values(tickets.reduce((acc,t) => { acc[t.qualification] = acc[t.qualification]||{ name:t.qualification, tickets:0 }; acc[t.qualification].tickets++; return acc; },{}));

  const urgentCount = tickets.filter(t=>t.priority==="Urgente").length;
  const resolvedCount = tickets.filter(t=>t.status==="Résolu").length;
  const ongoingCount = tickets.filter(t=>t.status==="En cours").length;

  const filteredTickets = tickets.filter(t=>t.client.toLowerCase().includes(search.toLowerCase())||t.agent.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="col-span-3 grid grid-cols-3 gap-4 p-4">
        <div className="text-center"><h2 className="text-xl font-bold">⚡ Tickets urgents</h2><p className="text-2xl">{urgentCount}</p></div>
        <div className="text-center"><h2 className="text-xl font-bold">✅ Résolus</h2><p className="text-2xl">{resolvedCount}</p></div>
        <div className="text-center"><h2 className="text-xl font-bold">📊 En cours</h2><p className="text-2xl">{ongoingCount}</p></div>
      </Card>

      <Card className="col-span-3 p-4">
        <h2 className="text-lg font-bold mb-4">➕ Ajouter un ticket</h2>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-2 mb-4">
          <Input placeholder="Titre" value={newTicket.title} onChange={e=>setNewTicket({...newTicket,title:e.target.value})}/>
          <Input placeholder="Agent" value={newTicket.agent} onChange={e=>setNewTicket({...newTicket,agent:e.target.value})}/>
          <Input placeholder="Client" value={newTicket.client} onChange={e=>setNewTicket({...newTicket,client:e.target.value})}/>
          <select className="border rounded p-2" value={newTicket.priority} onChange={e=>setNewTicket({...newTicket,priority:e.target.value})}>
            <option value="Basse">Basse</option>
            <option value="Moyenne">Moyenne</option>
            <option value="Haute">Haute</option>
            <option value="Urgente">Urgente</option>
          </select>
          <select className="border rounded p-2" value={newTicket.qualification} onChange={e=>setNewTicket({...newTicket,qualification:e.target.value})}>
            <option value="">-- Qualification --</option>
            {qualifications.map((q,i)=><option key={i} value={q}>{q}</option>)}
          </select>
          <Button onClick={handleAddTicket}>Ajouter</Button>
        </div>
        <div className="flex gap-2">
          <Input placeholder="Nouvelle qualification" value={newQualification} onChange={e=>setNewQualification(e.target.value)}/>
          <Button onClick={handleQualificationAdd}>Ajouter qualification</Button>
        </div>
      </Card>

      <Card className="col-span-3 p-4">
        <Input placeholder="🔍 Rechercher par client ou agent..." value={search} onChange={e=>setSearch(e.target.value)}/>
      </Card>

      <Card className="col-span-2">
        <CardContent>
          <h2 className="text-lg font-bold mb-4">Tickets</h2>
          <table className="w-full border-collapse">
            <thead><tr className="bg-gray-100 text-left"><th className="p-2">Ticket</th><th className="p-2">Client</th><th className="p-2">Agent</th><th className="p-2">Statut</th><th className="p-2">Priorité</th><th className="p-2">Qualification</th><th className="p-2">SLA</th><th className="p-2">Date</th></tr></thead>
            <tbody>{filteredTickets.map(t=>{const slaStatus=computeSLA(t.date); return (<tr key={t.id} className="border-b"><td className="p-2">{t.title}</td><td className="p-2">{t.client}</td><td className="p-2">{t.agent}</td><td className="p-2"><select className="border rounded p-1" value={t.status} onChange={e=>handleStatusChange(t.id,e.target.value)}><option value="Nouveau">Nouveau</option><option value="En cours">En cours</option><option value="Résolu">Résolu</option></select></td><td className="p-2"><Badge variant="destructive">{t.priority}</Badge></td><td className="p-2">{t.qualification}</td><td className="p-2"><Badge variant={slaStatus==="En retard"?"destructive":"secondary"}>{slaStatus}</Badge></td><td className="p-2">{t.date}</td></tr>);})}</tbody>
          </table>
        </CardContent>
      </Card>

      <Card><CardContent><h2 className="text-lg font-bold mb-4">Tickets par agent</h2><ResponsiveContainer width="100%" height={250}><BarChart data={stats}><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="tickets" fill="#2563eb" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></CardContent></Card>
      <Card><CardContent><h2 className="text-lg font-bold mb-4">Tickets par qualification</h2><ResponsiveContainer width="100%" height={250}><BarChart data={qualificationStats}><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="tickets" fill="#16a34a" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></CardContent></Card>
    </div>
  );
}
