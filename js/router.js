export class Router {
  constructor(routes) {
    this.routes = routes;
    this.currentView = null;
    
    window.addEventListener('popstate', () => this.handleRoute());
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-link]')) {
        e.preventDefault();
        this.navigate(e.target.getAttribute('href'));
      }
    });
  }

  navigate(path) {
    window.history.pushState({}, '', path);
    this.handleRoute();
  }

  async handleRoute() {
    const path = window.location.pathname;
    let route = this.routes.find(r => r.path === path) || 
                this.routes.find(r => r.path === '/');
    
    if (route) {
      this.currentView = await route.render();
      document.title = route.title || 'Kirundi Learning';
    }
  }
}