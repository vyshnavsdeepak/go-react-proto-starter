import { Routes, Route, Link } from 'react-router-dom'
import ContactsPage from './pages/ContactsPage'
import ContactFormPage from './pages/ContactFormPage'
import DealsPage from './pages/DealsPage'
import DealFormPage from './pages/DealFormPage'
import ActivitiesPage from './pages/ActivitiesPage'
import ActivityFormPage from './pages/ActivityFormPage'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-indigo-600">
                Proto-Form CRM
              </span>
              <div className="ml-10 flex space-x-4">
                <Link
                  to="/"
                  className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Contacts
                </Link>
                <Link
                  to="/deals"
                  className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Deals
                </Link>
                <Link
                  to="/activities"
                  className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Activities
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<ContactsPage />} />
          <Route path="/contacts/new" element={<ContactFormPage />} />
          <Route path="/contacts/:id" element={<ContactFormPage />} />
          <Route path="/deals" element={<DealsPage />} />
          <Route path="/deals/new" element={<DealFormPage />} />
          <Route path="/deals/:id" element={<DealFormPage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/activities/new" element={<ActivityFormPage />} />
          <Route path="/activities/:id" element={<ActivityFormPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
