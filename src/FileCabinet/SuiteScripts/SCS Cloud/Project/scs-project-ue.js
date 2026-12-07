var scsProjectUE = {

    TBDLocation: '1',

    beforeSubmit: function(type){
        if(type == 'create' || type == 'edit'){
            this.setProjectName();
            this.setContact();
        }

        return true;
    },

    /**
     * MB: The bin related process is temporarily disabled until further notice.
     * @param {String} type 
     */
    afterSubmit: function(type){
        if(type == 'create'){
            //this.createBin();
        }
        else if(type == 'edit'){
            //this.editAssociatedBin()
        }
    },

    setContact: function(){
        // Get Supervisor
        var contact = nlapiGetFieldValue('custentity_ic_builder_sup');
        if(contact){
            // Attach Contact
            nlapiAttachRecord('contact', contact, nlapiGetRecordType(), nlapiGetRecordId());
        }
        
    },

    /**
     * Sets the project name to the concatenation of the address and zip field
     * JIRA Issue: GAUGE-145  
     */
    setProjectName: function(){
        var streetAddress = nlapiGetFieldValue('custentity_ci_prj_street_address');
        var zip = nlapiGetFieldValue('custentity_ci_prj_zip');

        var projectName = streetAddress + ' - ' + zip;
        nlapiSetFieldValue('companyname', projectName);
    },

    /**
     * This function will create a bin associated to the created Project record
     * JIRA Issue: GAUGE-146
     */
    createBin: function(){
        var projectName = nlapiGetFieldValue('entityid');
        var newBinRecord = nlapiCreateRecord('bin');
        newBinRecord.setFieldValue('binnumber', projectName.substring(0,19));
        newBinRecord.setFieldValue('location', this.TBDLocation);
        nlapiSubmitRecord(newBinRecord); 
    },

    /**
     * Edit associated bin name if the Project name has changed
     */
    editAssociatedBin: function(){
        var oldRecord = nlapiGetOldRecord();
        var newRecord = nlapiGetNewRecord();

        var oldProjectName = oldRecord.getFieldValue('entityid');
        var newProjectName = newRecord.getFieldValue('entityid');

        // Project Name changed, so we must fin the Bin withthe old name and update its name
        if(oldProjectName != newProjectName){
            var binId = this.getBinId(oldProjectName);
            if(binId){
                nlapiSubmitField('bin', binId, 'binnumber', newProjectName.substring(0,19));
            }
        }
    },

    /** 
     * Returns the associated Bin by searchnig for a Bin with the same old project name
     */
    getBinId: function(binNumber){

        var binSearch = nlapiSearchRecord("bin",null,
            [
                ["binnumber","is",binNumber]
            ], 
            [
            ]
        );  
        
        // Should return one result
        if(binSearch){
            return binSearch[0].getId();
        }
        else{
            return false;
        }
    }
}