import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: '📋 看板', icon: '📋' },
  { to: '/dashboard', label: '📊 数据看板', icon: '📊' },
  { to: '/list', label: '📝 任务列表', icon: '📝' },
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="sidebar-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
