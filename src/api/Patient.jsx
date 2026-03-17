import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { apiFetch } from '../api/apiClient';
import {
  CCollapse,
  CContainer,
  CNavbar,
  CNavbarBrand,
  CNavbarNav,
  CNavbarToggler,
  CNavLink,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CForm,
  CFormInput,
  CFormLabel,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react';

function Appointments() {
  const { user, logout } = useAuth();
  const [visible, setVisible] = useState(false);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dob: ''
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const data = await apiFetch('/appointments/my');
      setPatients(data);
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingPatient) {
        await apiFetch(`/appointments/${editingPatient.id}`, {
          method: 'PUT',
          body: JSON.stringify(formData),
        });
      } else {
        await apiFetch('/appointments', {
          method: 'POST',
          body: JSON.stringify(formData),
        });
      }

      await fetchPatients();
      setModalVisible(false);
      setEditingPatient(null);
      setFormData({ name: '', email: '', phone: '', dob: '' });
    } catch (error) {
      console.error('Failed to save appointment:', error);
    }
  };

  const handleEdit = (patient) => {
    setEditingPatient(patient);
    setFormData({
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
      dob: patient.dob
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await apiFetch(`/appointments/${id}`, { method: 'DELETE' });
        await fetchPatients();
      } catch (error) {
        console.error('Failed to delete appointment:', error);
      }
    }
  };

  const openAddModal = () => {
    setEditingPatient(null);
    setFormData({ name: '', email: '', phone: '', dob: '' });
    setModalVisible(true);
  };

  return (
    <>
      <CNavbar expand="lg" className="bg-body-tertiary">
        <CContainer fluid>
          <CNavbarBrand href="#">Clinic Queue - Appointments</CNavbarBrand>
          <CNavbarToggler
            aria-label="Toggle navigation"
            aria-expanded={visible}
            onClick={() => setVisible(!visible)}
          />
          <CCollapse className="navbar-collapse" visible={visible}>
            <CNavbarNav as="nav">
              <CNavLink href="#" active>
                Home
              </CNavLink>
              <CNavLink href="#">My appointment</CNavLink>
              <CNavLink href="#">Booking</CNavLink>
              <CNavLink href="#" onClick={logout}>
                Logout
              </CNavLink>
            </CNavbarNav>
          </CCollapse>
        </CContainer>
      </CNavbar>

      <CContainer className="mt-4">
        <CRow>
          <CCol>
            <CCard>
              <CCardHeader>
                <div className="d-flex justify-content-between align-items-center">
                  <h5>Patients</h5>
                  <CButton color="primary" onClick={openAddModal}>
                    Add Patient
                  </CButton>
                </div>
              </CCardHeader>
              <CCardBody>
                {loading ? (
                  <div>Loading...</div>
                ) : (
                  <CTable>
                    <CTableHead>
                      <CTableRow>
                        <CTableHeaderCell>Name</CTableHeaderCell>
                        <CTableHeaderCell>Email</CTableHeaderCell>
                        <CTableHeaderCell>Phone</CTableHeaderCell>
                        <CTableHeaderCell>DOB</CTableHeaderCell>
                        <CTableHeaderCell>Actions</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {patients.map((patient) => (
                        <CTableRow key={patient.id}>
                          <CTableDataCell>{patient.name}</CTableDataCell>
                          <CTableDataCell>{patient.email}</CTableDataCell>
                          <CTableDataCell>{patient.phone}</CTableDataCell>
                          <CTableDataCell>{patient.dob}</CTableDataCell>
                          <CTableDataCell>
                            <CButton
                              color="warning"
                              size="sm"
                              className="me-2"
                              onClick={() => handleEdit(patient)}
                            >
                              Edit
                            </CButton>
                            <CButton
                              color="danger"
                              size="sm"
                              onClick={() => handleDelete(patient.id)}
                            >
                              Delete
                            </CButton>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>
                )}
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CContainer>

      <CModal visible={modalVisible} onClose={() => setModalVisible(false)}>
        <CModalHeader>
          <CModalTitle>{editingPatient ? 'Edit Patient' : 'Add Patient'}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm onSubmit={handleSubmit}>
            <CFormLabel>Name</CFormLabel>
            <CFormInput
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <CFormLabel>Email</CFormLabel>
            <CFormInput
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <CFormLabel>Phone</CFormLabel>
            <CFormInput
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
            <CFormLabel>Date of Birth</CFormLabel>
            <CFormInput
              type="date"
              value={formData.dob}
              onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
              required
            />
            <div className="mt-3">
              <CButton type="submit" color="primary" className="me-2">
                {editingPatient ? 'Update' : 'Add'}
              </CButton>
              <CButton color="secondary" onClick={() => setModalVisible(false)}>
                Cancel
              </CButton>
            </div>
          </CForm>
        </CModalBody>
      </CModal>
    </>
  );
}

export default Appointments;