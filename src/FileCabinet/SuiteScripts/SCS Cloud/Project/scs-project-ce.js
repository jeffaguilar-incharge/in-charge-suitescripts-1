var scsProjectCE = {
    eventType: '',

    pageInit: function(type){
        this.eventType = type;
    },

    fieldChanged: function(type, name, linenum){
        if(this.eventType == 'create' || this.eventType == 'edit'){
            if(name == 'custentity_ci_prj_street_address' || name == 'custentity_ci_prj_zip'){
                this.setProjectName();
            }           
            if(name == 'custentity_ic_cust_builder_list'){
                this.setCustomer(name);
            }
        }
    },
    
    setCustomer: function(name){
        nlapiSetFieldValue('parent', nlapiGetFieldValue(name));
    },

    /**
     * Sets the project name to the combination of address and zip on field change only 
     * when the Project is created.
     * 
     * JIRA Issue: GAUGE-145  
     */
    setProjectName: function(){
        var streetAddress = nlapiGetFieldValue('custentity_ci_prj_street_address');
        var zip = nlapiGetFieldValue('custentity_ci_prj_zip');

        var projectName = streetAddress + ' - ' + zip;
        nlapiSetFieldValue('companyname', projectName);
    }
}