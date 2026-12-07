var scsCopyProjectFieldsUE ={

	projectId: null,
	HOMEOWNER: 2,
	REQUESTER_ROLE: 1,

	beforeLoad: function(type, form, request){
		//nlapiLogExecution('debug', nlapiGetRecordType(), 'type: ' + type + ' | context: ' + nlapiGetContext().getExecutionContext());

		try {            
			if ( type == 'create' && nlapiGetContext().getExecutionContext() == 'userinterface' ) {
              var startTime = new Date().getTime();
			  this.setProjectId(request);
			  nlapiLogExecution('debug', nlapiGetRecordType(), this.projectId);

			  if(this.projectId){
					this.setDefaultValues(this.projectId);
			  }
              var endTime = new Date().getTime();
              var timpelapsed = (endTime - startTime)/1000;
              nlapiLogExecution('debug', 'Time Elapsed', [this.projectId,timpelapsed]);
		 	}
		} catch(e) {
			nlapiLogExecution('error', 'beforeLoad Error', JSON.stringify(e));
		}
	},

	setDefaultValues: function(projectId){

		 var projectRecord = nlapiLoadRecord('job', projectId);
		 var branch = projectRecord.getFieldValue('custentity_cseg_branch');
		 var community = projectRecord.getFieldValue('custentity_ic_community');
		 var city = projectRecord.getFieldValue('custentity_ci_prj_city');
		 var customer = projectRecord.getFieldValue('parent');
		 var planNumber = projectRecord.getFieldValue('custentity_plan_name');
		 var invoiceAddress = projectRecord.getFieldValue('custentity_ic_inv_address');
		 var primaryContact = this.getProjectPrimaryContactInfo(projectRecord);
		 var recordType = nlapiGetRecordType();
		 
		 //nlapiLogExecution('debug', 'contact object - ' + recordType, JSON.stringify(primaryContact));
		 

		 if(recordType == 'supportcase'){
			  // Set the Project
			  nlapiSetFieldValue('custevent_ic_prj_address', projectId);
			  // Set the Branch Field
			  nlapiSetFieldValue('custevent_cseg_branch', branch);
			  // Set the Community Field
			  nlapiSetFieldValue('custevent_ic_community', community);
			  // Set the Customer Field
			  nlapiSetFieldValue('custevent7', customer);
			  // Set Customer Name, Customer Number and Customer Email from Project's Primary Contact
			  if(primaryContact && recordType == 'supportcase'){
					nlapiSetFieldValue('custevent_ic_cust_name', primaryContact.name);
					nlapiSetFieldValue('custevent_ic_cust_email', primaryContact.email);
					nlapiSetFieldValue('custevent_ic_cust_phone', primaryContact.phone);
			  }
			  
		 }
		 else if(recordType == 'estimate' || recordType == 'salesorder'){
			  // Set the Project
			  nlapiSetFieldValue('job', projectId);
			  // Set the Branch Field
			  nlapiSetFieldValue('custbody_cseg_branch', branch);
			  // Set the Community Field
			  nlapiSetFieldValue('custbody_ic_community', community);
			  // Set the City Field
			  nlapiSetFieldValue('custbody_ic_city', city);
			  // Set the Customer Field
			  nlapiSetFieldValue('entity', customer);
			  // Set Plan Name/#
			  nlapiSetFieldValue('custbody_plan_number', planNumber);
			  // Set the Invoice Address Field
			  nlapiSetFieldValue('custbody_invoice_address', invoiceAddress);
			  // Set Customer Name, Customer Number and Customer Email from Project's Primary Contact
			  nlapiLogExecution('debug', 'primaryContact', primaryContact.superintendantStatus);
			  if(primaryContact && (recordType == 'salesorder' || recordType == 'estimate')){
					nlapiSetFieldValue('custbody_request_name', primaryContact.name);
					nlapiSetFieldValue('custbody_ic_request_email', primaryContact.email);
					nlapiSetFieldValue('custbody_ic_request_phone', primaryContact.phone);
					nlapiSetFieldValue('custbody_ic_super_svc_sts', primaryContact.superintendantStatus);
			  }
		 }
	},

	setProjectId: function(request){
		 var recordType = nlapiGetRecordType();
		 if(recordType == 'supportcase'){
			  this.projectId = request.getParameter('default');
		 }
		 else if(recordType = 'estimate' || recordType == 'salesorder'){
			  this.projectId = request.getParameter('entity');
		 }
	},

	/**
	 * The logic here is if the Customer Category is Homeowner (ID = 2) on the Project, we get the contact information from the Customer record.
	 * Otherwise, we get the Contact information from the Project's contact that has a role of Requester.
	 * 
	 * @param {nlobjRecord} projectRecord
	 */
	getProjectPrimaryContactInfo: function(projectRecord){
		 
		 var customerCategory = projectRecord.getFieldValue('custentity_ic_prg_cust_category');
		 var customerId = projectRecord.getFieldValue('parent');

		 var name = '';
		 var email = '';
		 var phone = ''
		 var superintendantStatus = '';

		 if(customerCategory == this.HOMEOWNER){
			  var customerFields = nlapiLookupField('customer', customerId, ['entityid', 'email', 'phone']);
			  if(customerFields){
					name = customerFields.entityid;
					email = customerFields.email;
					phone = customerFields.phone;
			  }
		 }
		 else{
			  var contactSearch = nlapiSearchRecord("contact",null,
					[
						 ["role","anyof", this.REQUESTER_ROLE], 
						 "AND", 
						 ["job.internalid","anyof",projectRecord.getId()]
						 ], 
					[
						 new nlobjSearchColumn("entityid").setSort(false), 
						 new nlobjSearchColumn("email"), 
						 new nlobjSearchColumn("mobilephone"), 
						 new nlobjSearchColumn("custentity_ic_super_svc_status"),
						 new nlobjSearchColumn("internalid","job",null)
					]
			  );

			  if(contactSearch){
					name = contactSearch[0].getValue('entityid');
					email = contactSearch[0].getValue('email');
					phone = contactSearch[0].getValue('mobilephone');
					superintendantStatus = contactSearch[0].getValue('custentity_ic_super_svc_status');
			  }
		 }

		 var primaryContactObj = {
			  name: name,  
			  email: email, 
			  phone:  phone,
			  superintendantStatus: superintendantStatus
		 }

		 //nlapiLogExecution('debug', 'primary contact project ' + projectRecord.getId(), JSON.stringify(primaryContactObj));

		 return primaryContactObj;
	}
}