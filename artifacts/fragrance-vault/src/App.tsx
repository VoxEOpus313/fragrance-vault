import React from "react"
import { AppLayout } from "./components/layout/AppLayout"
import Dashboard from "./pages/Dashboard"
import Collection from "./pages/Collection"
import ProductDetail from "./pages/ProductDetail"
import AddProduct from "./pages/AddProduct"
import Layering from "./pages/Layering"
import AILayeringStudio from "./pages/AILayeringStudio"
import WearToday from "./pages/WearToday"
import WardrobeEntrance from "./pages/WardrobeEntrance"
import MoodSelector from "./pages/MoodSelector"

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from '@/components/ui/toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import NotFound from '@/pages/not-found'
import { Route, Switch, Router as WouterRouter } from 'wouter'

const queryClient = new QueryClient()

/** Routes that live inside the AppLayout sidebar shell */
function AppRoutes() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/collection" component={Collection} />
        <Route path="/collection/:id" component={ProductDetail} />
        <Route path="/add" component={AddProduct} />
        <Route path="/layering" component={Layering} />
        <Route path="/ai-layering-studio" component={AILayeringStudio} />
        <Route path="/wear-today" component={WearToday} />
        <Route path="/mood" component={MoodSelector} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  )
}

function Router() {
  return (
    <Switch>
      {/* Full-screen entrance — no sidebar */}
      <Route path="/" component={WardrobeEntrance} />
      {/* All other routes use the standard AppLayout */}
      <Route component={AppRoutes} />
    </Switch>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  )
}

export default App
