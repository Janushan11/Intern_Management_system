const mongoose = require('mongoose');



const roleSchema = new mongoose.Schema(

    {

        name: {

            type: String,

            required: true,

            unique: true,

            trim: true,

            lowercase: true,

        },

        description: {

            type: String,

            trim: true,

            default: '',

        },

        permissions: {

            type: [String],

            default: [],

        },

        isSystem: {

            type: Boolean,

            default: false,

        },

    },

    {

        timestamps: true,

    }

);



// Indexing for faster lookups

roleSchema.index({ name: 1 });



module.exports = mongoose.model('Role', roleSchema);

