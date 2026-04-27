import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import CustomerForm from '../components/customer/CustomerForm';
import { customerApi } from '../services/api';
import type { Customer } from '../types/customer';

export default function NewCustomer() {
  const navigate = useNavigate();
  // Form now handles its own family search

  const handleSave = () => {
    toast.success('Customer created successfully!');
    navigate('/');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>New Customer</h1>
          <p>Fill in the form below to create a new customer record</p>
        </div>
      </div>
      <div className="page-body">
        <div className="card max-w-[780px] w-full mx-auto md:mx-0">
          <CustomerForm
            onSave={handleSave}
            onCancel={() => navigate('/')}
          />
        </div>
      </div>
    </div>
  );
}
