import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, ExternalLink, Briefcase, Newspaper, Bookmark, Share2 } from 'lucide-react';

export const NewsAndJobs: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchNews();
  }, [filter]);

  const fetchNews = async () => {
    setLoading(true);
    let query = supabase.from('ai_eval_news').select('*').order('published_at', { ascending: false });
    
    if (filter !== 'all') {
      query = query.eq('role_type', filter);
    }

    const { data } = await query;
    setItems(data || []);
    setLoading(false);
  };

  const filteredItems = items.filter(i => 
    i.title.toLowerCase().includes(search.toLowerCase()) || 
    i.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-200">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Career Edge Portal</h1>
            <p className="text-slate-400">Personalized technical news and premium job opportunities.</p>
          </div>
          <div className="flex gap-2 bg-slate-900/50 p-1 rounded-lg border border-slate-800">
            {['all', 'job', 'news'].map(type => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-4 py-1.5 text-sm font-bold uppercase tracking-wider rounded-md transition-all ${
                  filter === type ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </header>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input 
              placeholder="Search companies, roles, or topics..." 
              className="pl-10 bg-slate-900 border-slate-800 text-white h-12"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" className="h-12 border-slate-800 bg-slate-900 text-slate-400 font-bold">
            <Filter className="mr-2 h-4 w-4" /> Advanced
          </Button>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <Card key={item.id} className="group border-slate-800 bg-slate-900/40 hover:border-indigo-500/50 transition-all flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-4">
                    <Badge className={
                      item.role_type === 'job' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-blue-500/10 text-blue-400'
                    }>
                      {item.role_type === 'job' ? <Briefcase className="h-3 w-3 mr-1" /> : <Newspaper className="h-3 w-3 mr-1" />}
                      {item.role_type.toUpperCase()}
                    </Badge>
                    <div className="flex gap-2">
                       <button className="text-slate-600 hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-all">
                        <Bookmark className="h-4 w-4" />
                       </button>
                    </div>
                  </div>
                  <CardTitle className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-2">
                    {item.title}
                  </CardTitle>
                  <CardDescription className="font-bold text-slate-400 uppercase text-[10px] tracking-widest mt-1">
                    {item.company}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.tags?.map((tag: string) => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="pt-4 border-t border-slate-800">
                  <Button 
                    variant="link" 
                    className="text-indigo-400 p-0 h-auto font-bold flex items-center hover:no-underline group-hover:gap-2 transition-all"
                    onClick={() => window.open(item.source_url, '_blank')}
                  >
                    Read More / Apply <ExternalLink className="ml-1 h-3.3 w-3.3" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
