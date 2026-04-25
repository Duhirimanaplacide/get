import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { api, setAuth, getAuth } from './api'

const PAYMENT_CODE = '1261484'
const PAYMENT_NAME = 'Placide'
const BONUS_AMOUNT = 2000

function App() {
  const [user, setUser] = useState(null)
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAuth()
  }, [])

  const loadAuth = async () => {
    const auth = getAuth()
    if (auth.token && auth.user) {
      setUser(auth.user)
      try {
        const carsData = await api.getCars()
        setCars(carsData)
      } catch (e) {
        console.error(e)
      }
    }
    setLoading(false)
  }

  const handleLogin = (token, userData) => {
    setAuth(token, userData)
    setUser(userData)
    api.getCars().then(setCars).catch(console.error)
  }

  const handleLogout = () => {
    api.logout()
    setUser(null)
  }

  if (loading) {
    return <div className="auth-page"><div className="card auth-card">Loading...</div></div>
  }

  return (
    <Routes>
      <Route path="/" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to={user.isAdmin ? "/admin" : "/dashboard"} />} />
      <Route path="/register" element={!user ? <Register onLogin={handleLogin} /> : <Navigate to={user.isAdmin ? "/admin" : "/dashboard"} />} />
      <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to={user.isAdmin ? "/admin" : "/dashboard"} />} />
      <Route path="/dashboard" element={user ? <Dashboard user={user} cars={cars} onLogout={handleLogout} /> : <Navigate to="/login" />} />
      <Route path="/admin" element={user?.isAdmin ? <AdminDashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

function Login({ onLogin }) {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const data = await api.login(phone, password)
      onLogin(data.token, data.user)
      navigate(data.user.isAdmin ? '/admin' : '/dashboard')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-logo">💰</div>
        <h1 className="auth-title">GetProfit</h1>
        <p className="auth-subtitle">Grow your wealth with smart investments</p>
        {error && <div className="alert alert-danger" style={{ marginBottom: 16 }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Enter phone number" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" required />
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }}>Login to Account</button>
        </form>
        <p className="auth-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}

function Register({ onLogin }) {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const data = await api.register(phone, password)
      onLogin(data.token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-logo">🚀</div>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Start your investment journey today</p>
        {error && <div className="alert alert-danger" style={{ marginBottom: 16 }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Enter phone number" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create password" required />
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }}>Create Account</button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}

function Dashboard({ user, cars, onLogout }) {
  const [selectedCar, setSelectedCar] = useState(null)
  const [showPayment, setShowPayment] = useState(false)
  const [activeTab, setActiveTab] = useState('cars')
  const [deposits, setDeposits] = useState([])
  const [bonuses, setBonuses] = useState([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [depositsData, bonusesData] = await Promise.all([
        api.getDeposits(),
        api.getBonuses()
      ])
      setDeposits(depositsData)
      setBonuses(bonusesData)
    } catch (err) {
      console.error(err)
    }
  }

  const handleInvest = (car) => {
    setSelectedCar(car)
    setShowPayment(true)
  }

  const handleDepositConfirm = async () => {
    if (!selectedCar) return
    try {
      await api.createDeposit(selectedCar.id, selectedCar.price)
      await loadData()
    } catch (err) {
      alert(err.message)
    }
    setShowPayment(false)
    setSelectedCar(null)
    setActiveTab('my-investments')
  }

  const logout = () => {
    onLogout()
  }

  const myDeposits = deposits.filter(d => d.userId)
  const myBonuses = bonuses.filter(b => b.userId)
  const totalInvested = myDeposits.reduce((sum, d) => sum + d.amount, 0)
  const totalEarnings = myDeposits.reduce((sum, d) => {
    const car = cars.find(c => c.id === d.carId)
    return sum + (car ? car.profit - car.price : 0)
  }, 0) + myBonuses.reduce((sum, b) => sum + b.amount, 0)

  return (
    <div>
      <nav className="navbar">
        <div className="container nav-content">
          <div className="logo">GetProfit</div>
          <div className="nav-links">
            <Link to="/dashboard" onClick={logout}>Logout</Link>
            <span className="user-badge">{user.phone}</span>
          </div>
        </div>
      </nav>

      <div className="page">
        <div className="container">
          <div className="page-header">
            <h1 className="page-title">Welcome back, {user.phone} 👋</h1>
            <p className="page-subtitle">Track your investments and grow your wealth</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card stat-primary">
              <div className="stat-icon">💰</div>
              <div className="stat-info">
                <div className="stat-value">{totalInvested.toLocaleString()} RWF</div>
                <div className="stat-label">Total Invested</div>
              </div>
            </div>
            <div className="stat-card stat-success">
              <div className="stat-icon">📈</div>
              <div className="stat-info">
                <div className="stat-value">{totalEarnings.toLocaleString()} RWF</div>
                <div className="stat-label">Total Earnings</div>
              </div>
            </div>
            <div className="stat-card stat-secondary">
              <div className="stat-icon">🎁</div>
              <div className="stat-info">
                <div className="stat-value">{myBonuses.length}</div>
                <div className="stat-label">Bonuses Received</div>
              </div>
            </div>
          </div>

          {user.isAdmin && (
            <Link to="/admin" className="btn btn-secondary" style={{ marginBottom: 32, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span>⚙️</span> Admin Dashboard
            </Link>
          )}

          <div className="dashboard-tabs">
            <button className={`tab ${activeTab === 'cars' ? 'active' : ''}`} onClick={() => setActiveTab('cars')}>Available Cars</button>
            <button className={`tab ${activeTab === 'my-investments' ? 'active' : ''}`} onClick={() => setActiveTab('my-investments')}>My Investments</button>
          </div>

          {activeTab === 'cars' && (
            <div className="invest-section">
              <div className="section-header">
                <h2 className="section-title">Investment Opportunities</h2>
                <p className="section-subtitle">Choose a car and start earning returns in just 3 days</p>
              </div>
              <div className="grid grid-3">
                {cars.map(car => (
                  <div key={car.id} className="card car-card">
                    <div className="car-badge-popular">{car.id === 3 ? 'Most Popular' : car.id === 6 ? 'Premium' : ''}</div>
                    <div className="car-image">
                      {car.id === 1 ? '🚗' : car.id === 2 ? '🚕' : car.id === 3 ? '🚙' : car.id === 4 ? '🚌' : car.id === 5 ? '🚐' : '🏎️'}
                    </div>
                    <div className="car-content">
                      <h3 className="car-name">{car.name}</h3>
                      <div className="car-price">{car.price.toLocaleString()} RWF</div>
                      <div className="car-duration">⏱️ Returns in {car.duration}</div>
                      <div className="car-profit">
                        <div className="profit-header">
                          <span className="profit-label">Expected Return</span>
                          <span className="profit-value">+{car.profit.toLocaleString()} RWF</span>
                        </div>
                        <div className="profit-bar">
                          <div className="profit-fill" style={{ width: `${((car.profit - car.price) / car.price) * 100}%` }}></div>
                        </div>
                        <div className="profit-percent">+{Math.round(((car.profit - car.price) / car.price) * 100)}% ROI</div>
                      </div>
                      <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => handleInvest(car)}>
                        💎 Invest Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'my-investments' && (
            <div className="investments-list">
              <div className="section-header">
                <h2 className="section-title">My Investments</h2>
                <p className="section-subtitle">Track all your active investments and earnings</p>
              </div>
              {myDeposits.length === 0 ? (
                <div className="card empty-card">
                  <div className="empty-icon">📊</div>
                  <h3>No investments yet</h3>
                  <p className="empty-text">Start investing in one of our cars to grow your wealth</p>
                  <button className="btn btn-primary" onClick={() => setActiveTab('cars')}>Browse Cars</button>
                </div>
              ) : (
                <div className="grid grid-2">
                  {myDeposits.map(deposit => {
                    const car = cars.find(c => c.id === deposit.carId)
                    const expectedProfit = car ? car.profit - car.price : 0
                    return (
                      <div key={deposit.id} className="card investment-card">
                        <div className="investment-header">
                          <div className="investment-car">{car?.name || deposit.carName}</div>
                          <span className={`status-badge status-${deposit.status}`}>
                            {deposit.status === 'pending' ? '⏳ Pending' : '✅ Approved'}
                          </span>
                        </div>
                        <div className="investment-details">
                          <div className="investment-row">
                            <span>Invested Amount</span>
                            <span className="investment-amount">{deposit.amount.toLocaleString()} RWF</span>
                          </div>
                          <div className="investment-row">
                            <span>Expected Profit</span>
                            <span className="investment-profit">+{expectedProfit.toLocaleString()} RWF</span>
                          </div>
                          <div className="investment-row">
                            <span>Total Return</span>
                            <span className="investment-total">{(deposit.amount + expectedProfit).toLocaleString()} RWF</span>
                          </div>
                        </div>
                        <div className="investment-date">
                          📅 Invested on {new Date(deposit.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {showPayment && selectedCar && (
            <div className="modal-overlay">
              <div className="card modal-content">
                <button className="modal-close" onClick={() => { setShowPayment(false); setSelectedCar(null); }}>×</button>
                <div className="modal-header">
                  <div className="modal-icon">💳</div>
                  <h2>Complete Your Investment</h2>
                  <p className="modal-subtitle">Send payment to activate your investment</p>
                </div>
                <div className="payment-box">
                  <p className="payment-label">Deposit to this payment code:</p>
                  <div className="payment-code">{PAYMENT_CODE}</div>
                  <p className="payment-name">📛 Name: <strong>{PAYMENT_NAME}</strong></p>
                  <div className="payment-amount">
                    <span>Amount:</span>
                    <span className="amount-value">{selectedCar.price.toLocaleString()} RWF</span>
                  </div>
                </div>
                <div className="bonus-banner">
                  <span className="bonus-icon">🎁</span>
                  <div>
                    <strong>Bonus Reward!</strong>
                    <p>After admin confirms payment, you'll receive <strong>{BONUS_AMOUNT.toLocaleString()} RWF</strong> bonus!</p>
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleDepositConfirm}>
                  ✅ I Have Deposited
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('deposits')
  const [deposits, setDeposits] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({ users: 0, deposits: 0, totalDeposited: 0, totalBonuses: 0 })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [depositsData, usersData, statsData] = await Promise.all([
        api.getDeposits(),
        api.getUsers(),
        api.getStats()
      ])
      setDeposits(depositsData)
      setUsers(usersData)
      setStats(statsData)
    } catch (err) {
      console.error(err)
    }
  }

  const handleApprove = async (depositId) => {
    try {
      await api.approveDeposit(depositId)
      await loadData()
    } catch (err) {
      alert(err.message)
    }
  }

  const logout = () => {
    onLogout()
  }

  const pendingDeposits = deposits.filter(d => d.status === 'pending')
  const totalDeposits = deposits.reduce((sum, d) => sum + d.amount, 0)

  return (
    <div>
      <nav className="navbar">
        <div className="container nav-content">
          <div className="logo">GetProfit <span>Admin</span></div>
          <div className="nav-links">
            <Link to="/dashboard" onClick={logout}>Logout</Link>
            <span className="user-badge">Admin</span>
          </div>
        </div>
      </nav>

      <div className="page">
        <div className="container">
          <div className="page-header">
            <h1 className="page-title">Admin Dashboard ⚙️</h1>
            <p className="page-subtitle">Manage users and deposits</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card stat-primary">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <div className="stat-value">{stats.users}</div>
                <div className="stat-label">Registered Users</div>
              </div>
            </div>
            <div className="stat-card stat-warning">
              <div className="stat-icon">⏳</div>
              <div className="stat-info">
                <div className="stat-value">{pendingDeposits.length}</div>
                <div className="stat-label">Pending Deposits</div>
              </div>
            </div>
            <div className="stat-card stat-success">
              <div className="stat-icon">💰</div>
              <div className="stat-info">
                <div className="stat-value">{stats.totalDeposited.toLocaleString()}</div>
                <div className="stat-label">Total Deposited</div>
              </div>
            </div>
            <div className="stat-card stat-secondary">
              <div className="stat-icon">🎁</div>
              <div className="stat-info">
                <div className="stat-value">{stats.totalBonuses.toLocaleString()}</div>
                <div className="stat-label">Total Bonuses</div>
              </div>
            </div>
          </div>

          <div className="dashboard-tabs">
            <button className={`tab ${activeTab === 'deposits' ? 'active' : ''}`} onClick={() => setActiveTab('deposits')}>Deposits</button>
            <button className={`tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>Users</button>
          </div>

          {activeTab === 'deposits' && (
            <div className="card">
              {deposits.length === 0 ? (
                <div className="empty-state">No deposits yet</div>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Car</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deposits.map(deposit => (
                      <tr key={deposit.id}>
                        <td>{deposit.phone}</td>
                        <td>{deposit.carName}</td>
                        <td>{deposit.amount.toLocaleString()} RWF</td>
                        <td>{new Date(deposit.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-badge status-${deposit.status}`}>
                            {deposit.status}
                          </span>
                        </td>
                        <td>
                          {deposit.status === 'pending' && (
                            <button className="btn btn-primary" onClick={() => handleApprove(deposit.id)}>
                              Approve
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="card">
              {users.length === 0 ? (
                <div className="empty-state">No registered users</div>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Phone</th>
                      <th>Registered Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={i}>
                        <td>{u.phone}</td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App