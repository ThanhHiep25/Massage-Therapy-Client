import { BotMessageSquare } from 'lucide-react';
import MenuDrawer from '../../components/menu/MenuDrawer';
import Bar from '../../components/taskbar/Bar';
import { useNavigate } from 'react-router-dom';

const Home: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-[#FAF8F5] dark:bg-[#0F1412]">
      {/* Taskbar */}
      <div className="flex-shrink-0">
        <Bar />
      </div>

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        <MenuDrawer />
      </div>

      {/* Subtle Concierge Assistant Button */}
      <button
        type="button"
        onClick={() => navigate('/chatbot')}
        title="Trợ lý tư vấn SPA Royal"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#1B4332] px-4 py-3 text-xs font-medium tracking-wide text-[#FAF8F5] shadow-lg ring-1 ring-[#C5A059]/40 transition-all duration-200 hover:bg-[#143326] hover:shadow-xl"
      >
        <BotMessageSquare className="h-4 w-4 text-[#C5A059]" />
        <span className="hidden sm:inline">Tư vấn Spa</span>
      </button>
    </div>
  );
};

export default Home;
