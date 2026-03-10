/**
 * Initializes datepicker for ORDD elements.
 *
 * @since 9.28.3
 */
 var orddd_events_initiated = false;  var orddd_inside_update_zone = false;  var orddd_first_call = true;
 ( function() {

	// Stop if either tyche object or orddd parameters are missing.
	if ( 'undefined' === typeof tyche || 'undefined' === typeof orddd__params ) {
		return;
	}

	// ORDDD functions for datepicker.
	tyche.extend( tyche.orddd, {

		/**
		 * Gets parameters for all users - including vendors.
		 * @since 9.28.3
		 */
		get_orddd_params: function( vendor_id = '' ) {
			let params = {};

			if ( !tyche.orddd.is_variable_undefined( orddd__params ) && 'object' === typeof orddd__params ) {

				if ( '' !== vendor_id ) {

					if ( !tyche.orddd.is_variable_undefined( orddd__params[ vendor_id ] ) ) {
						return tyche.orddd.add_vendor_props( vendor_id, orddd__params[ vendor_id ] );
					}

					return {};
				}

				Object.entries( orddd__params ).forEach( function( entry ) {
					let vendor_id = entry[ 0 ],
						_params = entry[ 1 ];

					params[ vendor_id ] = tyche.orddd.add_vendor_props( vendor_id, _params );
				} );
			}

			return params;
		},

		/**
		 * Gets general parameters not particular to any vendor.
		 * @since 9.28.3
		 */
		get_general_params: function() {
			let general_params = [];

			if ( !tyche.orddd.is_variable_undefined( orddd__params ) && 'object' === typeof orddd__params ) {
				general_params = orddd__params[ 0 ][ 'general_params' ];
			}

			return general_params;
		},

		/**
		 * Gets the Admin parameters.
		 * @since 9.28.3
		 */
		get_admin_params: function() {
			let admin_params = [];

			if ( 'object' === typeof orddd_admin_params && !tyche.orddd.is_variable_undefined( orddd_admin_params ) ) {
				admin_params = orddd_admin_params;
			}

			return admin_params;
		},

		/**
		 * Gets Account parameters.
		 * @since 9.28.3
		 */
		get_account_params: function() {
			let account_params = [];

			if ( 'undefined' !== typeof( orddd_account_params ) && 'object' === typeof orddd_account_params ) {
				account_params = orddd_account_params;
			}

			return account_params;
		},

		/**
		 * Adds vendor specific properties to vendor parameters.
		 * @since 9.28.3
		 */
		add_vendor_props: function( vendor_id, params ) {

			let _params = params;

			// We can add vendor specific properties here to _params.
			_params.vendor_id = vendor_id;

			params = _params;

			return params;
		},

		/**
		 * Refreshes parameters for a vendor - in a case where global orddd__paams has been modified.
		 * @since 9.28.3
		 */
		refresh_orddd_params: function( params ) {

			if ( !tyche.orddd.is_variable_undefined( params ) && !tyche.orddd.is_variable_undefined( params.vendor_id ) ) {
				return tyche.orddd.add_vendor_props( params.vendor_id, orddd__params[ params.vendor_id ] );;
			}
		},

		/**
		 * Gets Custom Settings Parameters for the Vendor.
		 * @since 9.28.3
		 */
		get_custom_settings_params: function( params ) {

			return tyche.orddd.refresh_orddd_params( params )[ 'custom_settings' ];
		},

		/**
		 * Updates parameters for a vendor.
		 * @returns array
		 * @since 9.28.3
		 */
		update_orddd_params: function( vendor_id, index, value ) {

			if ( undefined !== orddd__params && 'object' === typeof orddd__params ) {

				if ( Array.isArray( index ) ) {
					let count = index.length;

					// Supports up to 5 indexes.
					switch ( count ) {
						case 1:
							orddd__params[ vendor_id ][ index[ 0 ] ] = value;
							break;

						case 2:
							orddd__params[ vendor_id ][ index[ 0 ] ][ index[ 1 ] ] = value;
							break;

						case 3:
							orddd__params[ vendor_id ][ index[ 0 ] ][ index[ 1 ] ][ index[ 2 ] ] = value;
							break;

						case 4:
							orddd__params[ vendor_id ][ index[ 0 ] ][ index[ 1 ] ][ index[ 2 ] ][ index[ 3 ] ] = value;
							break;

						case 5:
							orddd__params[ vendor_id ][ index[ 0 ] ][ index[ 1 ] ][ index[ 2 ] ][ index[ 3 ] ][ index[ 4 ] ] = value;
							break;
					}

				} else if ( '' !== index ) {
					orddd__params[ vendor_id ][ index ] = value;
				} else {
					orddd__params[ vendor_id ] = value;
				}

				return orddd__params[ vendor_id ];
			}
		},

		/**
		 * Updates General Settings params.
		 * @returns array
		 * @since 9.28.3
		 */
		update_general_params: function( index, value ) {

			if ( !Array.isArray( index ) ) {
				index = [ index ];
			}

			let general_settings_params = [ 'general_params', ...index ];

			return tyche.orddd.update_orddd_params( 0, general_settings_params, value );
		},

		/**
		 * Takes provided functions and runs for every available vendor in the orddd params.
		 * @param {object} fn Function that will be run for every available vendor.
		 * @since 9.28.3
		 */
		fn: function( fn ) {

			Object.entries( tyche.orddd.get_orddd_params() ).forEach( function( entry ) {
				fn( entry[ 0 ], entry[ 1 ] );
			} );
		},

		init: function() {

			tyche.orddd.init_datepicker();
			tyche.orddd.init_shipping_locations();
			tyche.orddd.disable_delivery();
			
			if ( tyche.orddd.is_user_on_account_page() ) {

				// Handles the functionality of Delivery fields on My Account page.
				// Code for function orddd_my_account_init() has been placed here.

				let account_params = tyche.orddd.get_account_params();

				tyche.orddd.init_datepicker_settings();

				tyche.orddd.fn( function( vendor_id, params ) {
					let field_name = params.orddd_field_name;

					if ( ( '' !== account_params.shipping_method || '' != account_params.location ) && 'on' === params.orddd_enable_shipping_based_delivery ) {
						tyche.orddd.load_delivery_date( params );
					}

					let default_date_str = account_params.orddd_my_account_default_date;

					if ( tyche.orddd.is_variable_valid( default_date_str ) ) {
						let default_date_arr = default_date_str.split( '-' ),
							default_date = new Date( default_date_arr[ 1 ] + '/' + default_date_arr[ 0 ] + '/' + default_date_arr[ 2 ] ),
							show = params.orddd_show_datepicker;

						if ( 'datetimepicker' == show ) {
							jQuery( '#' + field_name ).datetimepicker( 'setDate', default_date );
						} else {
							jQuery( '#' + field_name ).datepicker( 'setDate', default_date );
						}

						jQuery( '#h_deliverydate_' + vendor_id ).val( account_params.orddd_my_account_default_h_date );

						let default_date_inst = jQuery.datepicker._getInst( jQuery( '#' + field_name )[ 0 ] );
						if ( 'on' === params.orddd_enable_shipping_based_delivery ) {
							tyche.orddd.show_times_custom( params, default_date_str, default_date_inst );
						} else {
							tyche.orddd.show_times( params, default_date_str, default_date_inst );
						}
					}
				} );

				return;
			}

			if ( tyche.orddd.is_admin_user() ) {

				// Adds the Delivery information on Admin order page load.
				// Code for function orddd_init() has been placed here.

				let admin_params = tyche.orddd.get_admin_params();

				tyche.orddd.init_datepicker_settings();

				tyche.orddd.fn( function( vendor_id, params ) {
					//for order type
					if ( 'on' === params.enable_order_type ) {
						jQuery( `input[name="orddd_order_type"][value="${admin_params.orddd_order_type}"]` ).prop( 'checked', true );
					}

					let field_name = params.orddd_field_name;

					tyche.orddd.load_delivery_date( params );

					let default_date_str = admin_params.orddd_default_date,
						default_date = new Date();

					if ( tyche.orddd.is_variable_valid( default_date_str ) ) {
						let default_date_inst = jQuery.datepicker._getInst( jQuery( '#e_deliverydate_' + vendor_id )[ 0 ] ),
							default_date_arr = default_date_str.split( "-" );

						default_date = new Date( default_date_arr[ 1 ] + "/" + default_date_arr[ 0 ] + "/" + default_date_arr[ 2 ] );

						tyche.orddd.show_admin_times( params, default_date_str, default_date_inst );

						let show = params.orddd_show_datepicker;
						if ( 'datetimepicker' === show ) {

							let default_datetime = admin_params.default_date_time;
							if ( tyche.orddd.is_variable_valid( default_datetime ) ) {
								let time = default_datetime.split( ':' );

								// Set the Hours & minutes to be prepopulated in the time slider.
								default_date.setHours( time[ 0 ] );
								default_date.setMinutes( time[ 1 ] );
							}

							jQuery( '#' + field_name ).datetimepicker( "setDate", default_date );
						} else {
							jQuery( '#' + field_name ).datepicker( "setDate", default_date );
						}

						let inst = jQuery.datepicker._getInst( jQuery( '#' + field_name )[ 0 ] ),
							default_h_date = admin_params.orddd_default_h_date;

						// Show timeslots for selected default date.
						tyche.orddd.show_admin_times( params, default_h_date, inst );

						jQuery( '#h_deliverydate_' + vendor_id ).val( default_h_date );
						jQuery( '#' + field_name ).prop( 'disabled', false );
					}

					if ( '1' !== admin_params.orddd_delivery_enabled && 'on' !== admin_params.orddd_enable_delivery_date_for_category ) {
						jQuery( "#admin_delivery_fields" ).hide();;
						jQuery( "#is_virtual_product" ).html( "Delivery date settings are not enabled for the products." );
					}
				} );
			}
		},

		init_datepicker: function() {
			tyche.orddd.init_select_fields();
			tyche.orddd.maybe_clear_local_storage();
			tyche.orddd.init_orddd_locations();
			tyche.orddd.style_widget();
			tyche.orddd.init_datepicker_fields();
			tyche.orddd.orddd_events();
			tyche.orddd.datepicker_admin_functions();
			tyche.orddd.flatsome_theme_fix();
		},

		/**
		 * Initializes datepicker with the general settings.
		 * This function replaces the earlier load_general_settings() function.
		 * @since 9.28.3
		 */
		init_datepicker_settings: function() {
			tyche.orddd.fn( function( vendor_id, params ) {
				let field_name = params.orddd_field_name;

				jQuery( '#' + field_name ).prop( "disabled", false );

				let option_str = tyche.orddd.get_datepicker_options( params ),
					show = params.orddd_show_datepicker;

				if ( 'datetimepicker' === show ) {
					jQuery( '#' + field_name ).datetimepicker( option_str ).focus( function( event ) {
						jQuery( this ).trigger( "blur" );
						jQuery.datepicker.afterShow( event );
					} );
				} else {
					jQuery( '#' + field_name ).datepicker( option_str ).focus( function( event ) {
						jQuery( this ).trigger( "blur" );
						jQuery.datepicker.afterShow( event );
					} );
				}
			} );

			if ( !tyche.orddd.is_admin_user() ) {
				tyche.orddd.init_shipping_locations();
			}

		},

		/**
		 * Loads the Delivery information from the Local storage.
		 * This function is called when the Cart or Checkout page is first loaded
		 * This function replaces the earlier load_functions() function.
		 * @since 7.0
		 * @since 9.28.3
		 */
		init_shipping_locations: function() {

			tyche.orddd.fn( function( vendor_id, params ) {

				let field_name = params.orddd_field_name;
				jQuery( '#' + field_name ).prop( "disabled", false );

				let orddd_locations_value = jQuery( '#orddd_locations_' + vendor_id ).val();
				let orddd_location_session = localStorage.getItem( 'orddd_location_' + vendor_id + '_session' );
				if ( tyche.orddd.is_variable_valid( orddd_location_session ) && orddd_locations_value !== orddd_location_session ) {
					jQuery( "#orddd_locations_" + vendor_id ).val( orddd_location_session ).trigger( "change" );
				}

			} );



			if ( '1' !== tyche.orddd.get_general_params().update_order_review ) {
				tyche.orddd.orddd_update_delivery_session();
			}
		},

		init_select_fields: function() {
			tyche.orddd.fn( function( vendor_id, params ) {
				if ( 0 !== jQuery( '#orddd_locations_' + vendor_id  ).length && jQuery( '#orddd_locations_' + vendor_id  ).is( 'select' ) ) {
					jQuery( '#orddd_locations_' + vendor_id  ).select2();
				}
		} );

			tyche.orddd.fn( tyche.orddd.init_time_slot_select_fields );
		},

		init_time_slot_select_fields: function( vendor_id, params ) {
			if ( 0 !== jQuery( '#orddd_time_slot_' + vendor_id ).length && jQuery( '#orddd_time_slot_' + vendor_id ).is( 'select' ) ) {
				jQuery( '#orddd_time_slot_' + vendor_id ).select2();
			}
		},

		/**
		 * Clears the local storage every 2 hours.
		 */
		maybe_clear_local_storage: function() {

			tyche.orddd.fn( function( vendor_id, params ) {
				let orddd_last_check_date = localStorage.getItem( 'orddd_storage_next_time_' + vendor_id ),
					current_date = tyche.orddd.orddd_get_current_day( params ),
					ordd_next_date = new Date();

				if ( tyche.orddd.is_variable_valid( current_date ) ) {
					let split_current_date = current_date.split( '-' );
					ordd_next_date = new Date( split_current_date[ 2 ], ( split_current_date[ 1 ] - 1 ), split_current_date[ 0 ], params.orddd_current_hour, params.orddd_current_minute );
				}

				if ( null != orddd_last_check_date ) {
					if ( ordd_next_date.getTime() > orddd_last_check_date ) {
						localStorage.removeItem( 'orddd_storage_next_time_' + vendor_id );
						localStorage.removeItem( 'orddd_deliverydate_session_' + vendor_id );
						localStorage.removeItem( 'h_deliverydate_session_' + vendor_id );
						localStorage.removeItem( 'orddd_time_slot_' + vendor_id );
						localStorage.removeItem( 'orddd_availability_postcode' );
					}
				}
			} );
		},

		/**
		 * Gets shipping method for Admin.
		 *
		 */
		get_admin_shipping_method: function( update_zone = 'no' ) {
			let shipping_method_id = jQuery( "input[name=\"shipping_method_id[]\"]" ).val(),
				shipping_method = '';

			shipping_method = jQuery( "select[name=\"shipping_method[" + shipping_method_id + "]\"]" ).find( ":selected" ).val();
			if ( tyche.orddd.is_variable_undefined( shipping_method ) ) {
				shipping_method = '';
			}

			return shipping_method;
		},

		/**
		 * Gets the selected shipping method
		 *
		 * @function orddd_get_selected_shipping_method
		 * @returns {string} shipping_method - Shipping Method
		 * @since 7.1
		 */
		orddd_get_selected_shipping_method: function( vendor_id, update_zone = 'no' ) {

			let shipping_method = '',
				account_params = tyche.orddd.get_account_params(),
				general_params = tyche.orddd.get_general_params(),
				admin_params = tyche.orddd.get_admin_params();
			let shipping_index_for_vendor_id =  jQuery('#shipping_index_for_vendor_id_' + vendor_id ). val();
			if ( tyche.orddd.is_variable_undefined( shipping_index_for_vendor_id ) ) {
				shipping_index_for_vendor_id = 0;
			}

			if ( tyche.orddd.is_admin_user() ) {
				shipping_method = tyche.orddd.get_admin_shipping_method();
			} else if ( tyche.orddd.is_user_on_account_page() ) {
				shipping_method = account_params.shipping_method;
			} else {
				shipping_method = jQuery( "input[name=\"shipping_method[" + shipping_index_for_vendor_id +"]\"]:checked" ).val();

				if ( tyche.orddd.is_variable_undefined( shipping_method ) ) {
					shipping_method = jQuery( "select[name=\"shipping_method[" + shipping_index_for_vendor_id +"]\"] option:selected" ).val();
				}

				if ( tyche.orddd.is_variable_undefined( shipping_method ) ) {
					shipping_method = jQuery( "input[name=\"shipping_method[" + shipping_index_for_vendor_id +"]\"]" ).val();
				}

				if ( tyche.orddd.is_variable_undefined( shipping_method ) ) {
					shipping_method = jQuery( "input[name=\"shipping_method_[" + shipping_index_for_vendor_id +"]\"]:checked" ).val();
				}

				if ( tyche.orddd.is_variable_undefined( shipping_method ) && 'no' === update_zone ) {
					shipping_method = general_params.orddd_shipping_id;
				}

				if ( tyche.orddd.is_variable_undefined( shipping_method ) ) {
					shipping_method = '';
				}
				
				if( shipping_method === "" ) {
					if ( jQuery( "input.shipping_method" ).data( 'index' ) ) {
						shipping_method_index = jQuery( "input.shipping_method" ).data( 'index' );
						if ( ! tyche.orddd.is_variable_undefined( shipping_method_index ) ) {
							shipping_method = jQuery( "input[name=\"shipping_method[" + shipping_method_index + "]\"]" ).val();
						}
					}
				}
			}

			if ( -1 !== shipping_method.indexOf( 'usps' ) && ( shipping_method.split( ":" ).length ) < 3 ) {
				shipping_method = general_params.orddd_zone_id + ":" + shipping_method;
			} else if ( -1 === shipping_method.indexOf( 'wf_fedex_woocommerce_shipping' ) && -1 !== shipping_method.indexOf( 'fedex' ) && ( shipping_method.split( ":" ).length ) < 3 ) {
				shipping_method = general_params.orddd_zone_id + ":" + shipping_method;
			} else if ( tyche.orddd.is_admin_user() ) {

				shipping_method = general_params.orddd_shipping_id;

				if ( !tyche.orddd.is_variable_undefined( admin_params.orddd_canada_post_id ) ) {
					shipping_method = admin_params.orddd_canada_post_id;
				}
			}

			// Check if the shipping package for Advance Shipping Packages for WooCommerce plugin are added.
			// If yes check for the shipping methods for the shipping package.
			if ( !tyche.orddd.is_variable_undefined( jQuery( "#orddd_shipping_package_to_load" ).val() ) && '' !== jQuery( "#orddd_shipping_package_to_load" ).val() ) {
				let shipping_package = jQuery( "#orddd_shipping_package_to_load" ).val();
				let shipping_package_method = jQuery( "input[name=\"shipping_method[" + shipping_package + "]\"]:checked" ).val();

				if ( tyche.orddd.is_variable_undefined( shipping_package_method ) ) {
					shipping_package_method = jQuery( "select[name=\"shipping_method[" + shipping_package + "]\"] option:selected" ).val();
				}

				if ( tyche.orddd.is_variable_undefined( shipping_package_method ) ) {
					shipping_package_method = jQuery( "input[name=\"shipping_method[" + shipping_package + "]\"]" ).val();
				}

				if ( tyche.orddd.is_variable_undefined( shipping_package_method ) ) {
					shipping_method = shipping_package_method + ":" + shipping_package;
				}
			}

			let recurring_key = general_params.recurring_cart_key;

			if ( tyche.orddd.is_variable_valid( recurring_key ) ) {
				let recurring_shipping_method = jQuery( "input[name=\"shipping_method[" + recurring_key + "]\"]:checked" ).val();

				if ( !tyche.orddd.is_variable_undefined( recurring_shipping_method ) ) {
					shipping_method = recurring_shipping_method;
				}
			}

			if ( ! isNaN( shipping_method ) && true === general_params.woocommerce_advanced_flat_rate ) {
				shipping_method = 'advanced_flat_rate_shipping:' + shipping_method;
			}

			if( '' == shipping_method && ! tyche.orddd.is_variable_undefined( orddd__params[0].orddd_selected_shipping_method ) ) {
				shipping_method = orddd__params[0].orddd_selected_shipping_method;
			}

			return shipping_method;
		},

		/**
		 * Display pickup locations if shipping method is Local Pickup or Order type is 'Pickup'.
		 */
		init_orddd_locations: function() {
			tyche.orddd.fn( function( vendor_id, params ) {
			
				let shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );
				
				let order_type = jQuery('input[name="orddd_order_type"]:checked').val();

				if ( ( params.wc_needs_shipping && -1 === shipping_method.indexOf( 'local_pickup' ) && tyche.orddd.is_variable_undefined( order_type ) ) || ( ! tyche.orddd.is_variable_undefined( order_type ) && 'pickup' !== order_type ) ) {
					jQuery( "#orddd_locations_" + vendor_id + "_field" ).hide();
					jQuery( "#orddd_locations_" + vendor_id ).val( "select_location" ).trigger( "change" );
					jQuery( "#orddd_locations_" + vendor_id ).prop( "selectedIndex", 0 ).trigger( "change" );
					return;
				}			

				jQuery( "#orddd_locations_" + vendor_id + "_field" ).show();

				let orddd_location_session = localStorage.getItem( 'orddd_location_' + vendor_id + '_session' );
				let orddd_location_value   = jQuery( "#orddd_locations_" + vendor_id ).val();

				if ( 'on' === params.orddd_auto_populate_first_pickup_location &&
					( '' === orddd_location_session ||
						undefined === orddd_location_session ||
						null === orddd_location_session ||
						'select_location' === orddd_location_session )
				) {
					jQuery( "#orddd_locations_" + vendor_id  ).prop( "selectedIndex", 1 ).trigger( "change" );
					return;
				}

				if ( tyche.orddd.is_variable_valid( orddd_location_session ) &&
					'' !== orddd_location_session &&
					null !== orddd_location_session &&
					orddd_location_value !== orddd_location_session
				) {
					jQuery( "#orddd_locations_" + vendor_id  ).val( orddd_location_session ).trigger( "change" );
					return;
				}

				if ( '' === orddd_location_session ||
					undefined === orddd_location_session ||
					'select_location' === orddd_location_session
				) {
					jQuery( "#orddd_locations_" + vendor_id  ).prop( "selectedIndex", 0 ).trigger( "change" );
				}

			} );
		},

		is_pickup_enabled: function( vendor_id, params ) {
			let shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );
				
			let order_type = jQuery('input[name="orddd_order_type"]:checked').val();
			if ( ( params.wc_needs_shipping && -1 === shipping_method.indexOf( 'local_pickup' ) && tyche.orddd.is_variable_undefined(order_type ) ) || ( ! tyche.orddd.is_variable_undefined( order_type ) && 'pickup' !== order_type ) ) {
				return false;
			}	

			return true;
		},
		disable_delivery: function() {
			let order_type = orddd__params[0].enable_order_type;

			if ( 'on' === order_type && false === orddd__params[0].orddd_order_type_minimum_amount  ) {
				jQuery('#orddd_order_type_delivery').prop('disabled', true);
				jQuery('#orddd_order_type_pickup').prop('checked', true);
				jQuery('#orddd_min_delivery').css('display', 'block');
			}
		},

		sort_locations_by_distance: function( vendor_id, params ) {
			if ( ! tyche.orddd.is_pickup_enabled( vendor_id, params ) || 'distance_from_customer' !== params.orddd_location_sort_order ) {
				return;
			}

			jQuery.ajax( {
				type: 'GET',
				url: params.wc_ajax_url.toString().replace( '%%endpoint%%', 'orddd_sort_locations' ),
				async: false,
				success: function( response ) {
					jQuery( '#orddd_locations_' + vendor_id ).empty();

					for ( const property in response ) {
						jQuery( '#orddd_locations_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
							value: property,
						} ).text( response[property]['address'] ) );
					}

					jQuery( "#orddd_locations_" + vendor_id  ).prop( "selectedIndex", 0 ).trigger( "change" );
				}
			} );
		},
		

		/**
		 * Availability widget settings
		 */
		style_widget: function() {

			let local_storage_postcode = localStorage.getItem( "orddd_availability_postcode" );

			if ( local_storage_postcode != '' && local_storage_postcode != 'undefined' && local_storage_postcode != null ) {
				jQuery( '#billing_postcode' ).val( local_storage_postcode );
			}

			let orddd_available_dates_color = jQuery( "#orddd_available_dates_color" ).val() + '59';
			let orddd_booked_dates_color = jQuery( "#orddd_booked_dates_color" ).val() + '59';

			jQuery( ".partially-booked" ).children().attr( 'style', 'background: linear-gradient(to bottom right, ' + orddd_booked_dates_color + ' 0%, ' + orddd_booked_dates_color + ' 50%, ' + orddd_available_dates_color + ' 50%, ' + orddd_available_dates_color + ' 100%);' );
			jQuery( ".available-deliveries" ).children().attr( 'style', 'background: ' + orddd_available_dates_color + ' !important;' );
		},

		/**
		 * Load the time slots in a list view.
		 */
		orddd_load_time_slots_list: function( params ) {

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				container;

			jQuery( '#orddd_time_slot_' + vendor_id ).addClass( 'ordddSelect_' + vendor_id );

			if ( 0 === jQuery( '#orddd_list_view_select_' + vendor_id ).length ) {
				container = jQuery( "<div class='orddd_list_view_select orddd_list_view_container' id='orddd_list_view_select_" + vendor_id + "' />" );
			} else {
				container = jQuery( '#orddd_list_view_select_' + vendor_id );

				if ( container.find( 'label' ).length > 0 ) {
					container.find( 'label' ).remove();
				}
			}

			jQuery( '#orddd_list_view_select_' + vendor_id + ' > select' ).css( 'display', 'none' );
			jQuery( '#orddd_time_slot_' + vendor_id + '_field'+ ' span.select2' ).css( 'display', 'none' );

			jQuery( '#orddd_time_slot_' + vendor_id ).each( function( selectIndex, selectElement ) {

				let select = jQuery( selectElement );
				select.parent().append( container );
				container.append( select );

				jQuery( '.ordddSelect_' + vendor_id + ' option' ).each( function( optionIndex, optionElement ) {
					if ( 'select' === jQuery( this ).val() || 0 === jQuery( this ).val() || '' === jQuery( this ).val() ) {
						if ( 0 === jQuery( '#orddd-empty-slots-' + vendor_id ).length && 0 === jQuery( '#orddd-na-slots-' + vendor_id ).length ) {
							jQuery( '<p id="orddd-empty-slots-' + vendor_id + '"><small>' + params.emptyListText + '</small></p>' ).appendTo( '#orddd_time_slot_' + vendor_id + '_field');
						}

						return;
					} else if ( 'NA' === jQuery( this ).val() ) {
						if ( 0 === jQuery( '#orddd-na-slots-' + vendor_id ).length ) {
							jQuery( '#orddd-empty-slots-' + vendor_id ).remove();
							jQuery( '<p id="orddd-na-slots-' + vendor_id + '"><small>' + params.NAText + '</small></p>' ).appendTo( '#orddd_time_slot_' + vendor_id + '_field');
						}

						return;
					}

					jQuery( '#orddd-empty-slots-' + vendor_id ).remove();
					jQuery( '#orddd-na-slots-' + vendor_id ).remove();

					let radioGroup = select.attr( 'id' ) + "Group",
						label = jQuery( "<label class='list-view'>" );

					container.append( label );

					if ( jQuery( this ).prop( 'selected' ) ) {
						label.addClass( 'selected' );
					}

					jQuery( "<input type='radio' name='" + radioGroup + "' />" )
						.attr( "value", jQuery( this ).val() )
						.click( ( function() {
							select.val( jQuery( this ).text() );
						} ) ) //radio updates select - see optional below
						.appendTo( label );

					let time = jQuery( this ).text();

					jQuery( "<span> " + time + " </span>" ).appendTo( label );
				} );

				jQuery( '#orddd_list_view_select_' + vendor_id ).on( "click", "label", function( e ) {
					let slot = jQuery( 'input[name="orddd_time_slot_' + vendor_id + 'Group"]:checked ' ).val();
					jQuery( '#orddd_time_slot_' + vendor_id + ' option[value="' + slot + '"]' ).prop( 'selected', true ).trigger( 'change' );
					jQuery( jQuery( '#orddd_list_view_select_' + vendor_id ) ).find( ".selected" ).removeClass( "selected" );
					jQuery( this ).addClass( "selected" );
				} );
			} );
		},

		/**
		 * Adjust the datepicker size for mobile
		 */
		adjust_datepicker_size: function( field_name ) {
			jQuery.extend( jQuery.datepicker, {
				afterShow: function( event ) {
					let z_index = 9999,
						vendor_id = -1,
						id = jQuery.datepicker._getInst( event.target ).dpDiv.parent().attr( 'data-vendor-id' );

					if ( tyche.orddd.is_variable_valid( id ) ) {
						vendor_id = parseInt( id );
					}

					let params = tyche.orddd.get_orddd_params( vendor_id );

					if ( Array.isArray( params ) && 0 !== Object.keys( params ).length ) {

						let field_name = params.orddd_field_name;

						if ( jQuery.datepicker._getInst( event.target ).dpDiv.css( 'z-index' ) > z_index ) {
							z_index = jQuery.datepicker._getInst( event.target ).dpDiv.css( 'z-index' );
						}

						jQuery.datepicker._getInst( event.target ).dpDiv.css( "z-index", z_index );

						// If the device is mobile then make the calendar appear below the input field.
						if ( screen.width < 600 ) {
							jQuery.datepicker._getInst( event.target ).dpDiv.css( {
								top: jQuery( '#' + field_name ).offset().top + 35,
								left: jQuery( '#' + field_name ).offset().left
							} );
						}

						let width = '41em';

						if ( "1" === params.orddd_number_of_months && tyche.orddd.is_admin_user() ) {
							width = '17em'
						} else if ( "1" === params.orddd_number_of_months ) {
							width = '300px';
						}

						jQuery.datepicker._getInst( event.target ).dpDiv.css( "width", width );
					}
				}
			} );

			// If the device is mobile then the input field will move to the top.
			if ( screen.width < 600 ) {
				jQuery( '#' + field_name ).focus( function() {
					jQuery( 'html, body' ).animate( {
						//scrollTop: jQuery( this ).offset().top - 25
					}, 10 );
				} );
			}
		},

		/**
		 * This function disables the date in the calendar for disabled weekdays and for which lockout is reached.
		 *
		 * @function dwd
		 * @returns Returns true or false based on date available or not
		 * @since 1.0
		 */
		dwd: function( params, date ) {

			let lockout_calculation = 'yes';

			if ( 'on' === params.orddd_subscriptions_settings &&
				"undefined" !== typeof params.orddd_if_renewal_subscription &&
				'yes' === params.orddd_if_renewal_subscription ) {
				lockout_calculation = 'no';
			}

			let orddd_disabled_days_str = tyche.orddd.orddd_get_disabled_days( params ),
				orddd_disabled_weekdays_str = tyche.orddd.orddd_get_disabled_weekdays( params ),
				orddd_lockout_days = tyche.orddd.orddd_get_lockout_days( params ),
				orddd_delivery_date_holidays = tyche.orddd.orddd_get_holidays( params );

			let lockoutDays = JSON.parse( '[' + orddd_lockout_days + ']' ),
				holidayDays = JSON.parse( '[' + orddd_delivery_date_holidays + ']' ),
				holidays = [];

			for ( let i = 0; i < holidayDays.length; i++ ) {
				if ( tyche.orddd.is_variable_valid( [ holidayDays, i ] ) ) {
					let holidays_array = holidayDays[ i ].split( ":" );
					holidays[ i ] = holidays_array[ 1 ];
				}
			}

			let m = date.getMonth(),
				d = date.getDate(),
				y = date.getFullYear();

			let startDaysDisabled = JSON.parse( "[" + orddd_disabled_days_str + "]" ),
				startWeekDaysDisabled = JSON.parse( "[" + orddd_disabled_weekdays_str + "]" );

			let orddd_weekdays = [];
			if ( 'on' !== params.orddd_enable_shipping_based_delivery ) {
				orddd_weekdays = JSON.parse( "[" + params.orddd_load_delivery_date_var + "]" );
			} else {
				let hidden_var_obj = params.orddd_hidden_vars_str,
					html_vars_obj = jQuery.parseJSON( hidden_var_obj || '{}' );

				if ( null === html_vars_obj ) {
					html_vars_obj = {};
				}

				jQuery.each( html_vars_obj, function( key, value ) {
					orddd_weekdays = JSON.parse( "[" + value.hidden_vars + "]" );
				} );
			}

			for ( let i = 0; i < startDaysDisabled.length; i++ ) {
				if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, startDaysDisabled ) ) {
					let disabled_date = new Date( ( m + 1 ) + '-' + d + '-' + y ),
						disabled_day = disabled_date.getDay();

					if ( !tyche.orddd.is_variable_undefined( orddd_weekdays[ 0 ] ) &&
						!tyche.orddd.is_variable_undefined( orddd_weekdays[ 0 ][ "orddd_weekday_" + disabled_day ] ) &&
						'checked' !== orddd_weekdays[ 0 ][ "orddd_weekday_" + disabled_day ] &&
						date.getDay() === disabled_day ) {
						return [ false, "disabled_weekdays", '' ];
					} else {
						return [ false, "cut_off_time_over", params.cutOffTimeText ];
					}
				}
			}

			for ( let i = 0; i < startWeekDaysDisabled.length; i++ ) {
				if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, startWeekDaysDisabled ) ) {
					let disabled_date = new Date( ( m + 1 ) + '-' + d + '-' + y ),
						disabled_day = disabled_date.getDay(),
						lastItem = startWeekDaysDisabled.pop();

					if (
						( !tyche.orddd.is_variable_undefined( orddd_weekdays[ 0 ] ) &&
							!tyche.orddd.is_variable_undefined( orddd_weekdays[ 0 ][ "orddd_weekday_" + disabled_day ] ) &&
							'checked' !== orddd_weekdays[ 0 ][ "orddd_weekday_" + disabled_day ] &&
							date.getDay() == disabled_day
						) || -1 === jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, holidays ) ) {
						return [ false, "disabled_weekdays", '' ];
					}

					if ( ( m + 1 ) + '-' + d + '-' + y === lastItem ) {
						return [ false, "cut_off_time_over", params.cutOffTimeText ];
					} else {
						return [ false, "disabled_weekdays", '' ];
					}
				}
			}

			if ( 'yes' === lockout_calculation ) {
				for ( let i = 0; i < lockoutDays.length; i++ ) {
					if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, lockoutDays ) ) {
						return [ false, "booked_dates", params.bookedText ];
					}
				}
			}

			let weekdays = [];
			weekdays[ 'monday' ] = 1;
			weekdays[ 'tuesday' ] = 2;
			weekdays[ 'wednesday' ] = 3;
			weekdays[ 'thursday' ] = 4;
			weekdays[ 'friday' ] = 5;
			weekdays[ 'saturday' ] = 6;
			weekdays[ 'sunday' ] = 0;

			let day = 'orddd_weekday_' + date.getDay(),
				weekday_enabled = tyche.orddd.orddd_day_check( params, day ),
				specific_dates_enabled = tyche.orddd.orddd_specific_dates_enabled( params ),
				specific_dates = tyche.orddd.orddd_get_specific_dates( params );

			if ( tyche.orddd.is_admin_user() ) {
				weekday_enabled = 'checked';
			}
			if ( 'checked' === weekday_enabled ) {
				let add_tooltip_for_weekday = params.add_tooltip_for_weekday,
					is_tooltip_set = 'no';

				if ( tyche.orddd.is_variable_valid( add_tooltip_for_weekday ) ) {
					let weekday_tooltip_arr = add_tooltip_for_weekday.split( ";" );

					for ( let i = 0; i < weekday_tooltip_arr.length; i++ ) {
						let tooltip_arr = weekday_tooltip_arr[ i ].split( '=>' ),
							weekday = tooltip_arr[ 0 ],
							weekday_tooltip = tooltip_arr[ 1 ];

						if ( !tyche.orddd.is_variable_undefined( typeof weekdays[ weekday ] ) && date.getDay() === weekdays[ weekday ] ) {
							return [ true, '', weekday_tooltip ];
						} else {
							is_tooltip_set = 'no';
						}
					}
				}

				if ( 'no' === is_tooltip_set ) {
					return [ true ];
				}
			}

			if ( "on" === specific_dates_enabled && tyche.orddd.is_variable_valid( specific_dates ) ) {
				let deliveryDates = JSON.parse( '[' + specific_dates + ']' );

				for ( let i = 0; i < deliveryDates.length; i++ ) {
					if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, deliveryDates ) ) {
						return [ true ];
					}
				}
			}

			return [ false ];
		},

		/**
		 * This function disables the date in the calendar for holidays.
		 *
		 * @function nd
		 * @returns Returns true or false based on date available or not
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		nd: function( params, date ) {

			let holidays = tyche.orddd.orddd_get_holidays( params ),
				disabledDays = JSON.parse( '[' + holidays + ']' );

			let m = date.getMonth(),
				d = date.getDate(),
				y = date.getFullYear();

			for ( let i = 0; i < disabledDays.length; i++ ) {
				if ( tyche.orddd.is_variable_valid( [ disabledDays, i ] ) ) {
					let holidays_array = disabledDays[ i ].split( ":" );
					if ( holidays_array[ 1 ] === ( ( m + 1 ) + '-' + d + '-' + y ) ||
						holidays_array[ 1 ] === ( ( m + 1 ) + '-' + d )
					) {
						if ( '' === holidays_array[ 0 ] ) {
							return [ false, "holidays", "Holiday" ];
						} else {
							return [ false, "holidays", holidays_array[ 0 ] ];
						}
					}
				}
			}

			let weekdays = [];
			weekdays[ 'monday' ] = 1;
			weekdays[ 'tuesday' ] = 2;
			weekdays[ 'wednesday' ] = 3;
			weekdays[ 'thursday' ] = 4;
			weekdays[ 'friday' ] = 5;
			weekdays[ 'saturday' ] = 6;
			weekdays[ 'sunday' ] = 0;

			let add_tooltip_for_weekday = params.add_tooltip_for_weekday,
				is_tooltip_set = 'no';

			if ( tyche.orddd.is_variable_valid( add_tooltip_for_weekday ) ) {
				let weekday_tooltip_arr = add_tooltip_for_weekday.split( ";" );
				for ( let i = 0; i < weekday_tooltip_arr.length; i++ ) {
					let tooltip_arr = weekday_tooltip_arr[ i ].split( '=>' ),
						weekday = tooltip_arr[ 0 ],
						weekday_tooltip = tooltip_arr[ 1 ];

					if ( !tyche.orddd.is_variable_undefined( weekdays[ weekday ] ) && date.getDay() === weekdays[ weekday ] ) {
						return [ true, '', weekday_tooltip ];
					} else {
						is_tooltip_set = 'no';
					}
				}
			}

			if ( 'no' === is_tooltip_set ) {
				return [ true ];
			}
		},

		/**
		 * This function returns the availability of the dates in the calendar.
		 *
		 * @function pd
		 * @returns Returns true or false based on date available or not
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		pd: function( params, date ) {
			let vendor_id = tyche.orddd.get_vendor_id( params ),
				field_name = params.orddd_field_name,
				orddd_unique_settings = params.orddd_unique_custom_settings,
				current_date = tyche.orddd.orddd_get_min_date( params ),
				split_current_date = current_date.split( '-' ),
				current_day_to_check = new Date( split_current_date[ 1 ] + '/' + split_current_date[ 0 ] + '/' + split_current_date[ 2 ] ),
				current_time = current_day_to_check.getTime(),
				date_time = date.getTime(),
				orddd_enable_availability_display = params.orddd_enable_availability_display;

			if ( date_time >= current_time ) {
				let day = 'orddd_weekday_' + date.getDay(),
					m = date.getMonth(),
					d = date.getDate(),
					y = date.getFullYear();

				let dfm = ( m + 1 ) + '-' + d + '-' + y,
					partially_booked_str = tyche.orddd.orddd_partially_booked_dates( params );

				if ( tyche.orddd.is_variable_valid( partially_booked_str ) ) {
					partially_booked_str = partially_booked_str.replaceAll( "'", '' );
				}

				if ( tyche.orddd.is_variable_valid( partially_booked_str ) && 'on' === params.orddd_show_partially_booked_dates ) {

					let partial_availability_str = '',
						partially_booked = partially_booked_str.split( "," );

					partially_booked = partially_booked.filter( Boolean );

					for ( let i = 0; i <= partially_booked.length; i++ ) {

						if ( tyche.orddd.is_variable_valid( [ partially_booked, i ] ) ) {
							let partially_booked_arr = partially_booked[ i ].split( "&gt;" );

							if ( 'available_slots' === partially_booked_arr[ 0 ] ) {
								partial_availability_str = partial_availability_str + partially_booked_arr[ 1 ].replace( /--/gi, "\n" );
							}

							if ( partially_booked_arr[ 0 ] === dfm ) {

								partial_availability_str = '';

								if ( 'on' === orddd_enable_availability_display ) {
									partial_availability_str = partial_availability_str + partially_booked_arr[ 1 ].replace( /--/gi, "\n" );
								}

								if ( 0 === jQuery( '#' + field_name ).length && 0 === jQuery( 'input[id^=' + field_name + ']' ).length ) {
									return [ true, "undefined ui-datepicker-unselectable partially-booked", partial_availability_str ];
								} else {
									return [ true, "partially-booked", partial_availability_str ];
								}
							}
						}
					}
				}

				let available_deliveries = tyche.orddd.orddd_available_deliveries( params );
				available_deliveries = available_deliveries.replaceAll( "'", '' );

				let timeslots_enabled = 'off';

				if ( 'global_settings' !== orddd_unique_settings && 'on' === tyche.orddd.get_custom_settings_params( params ).time_slot_enable_for_shipping_method ) {
					timeslots_enabled = 'on';
				} else if ( ( 'global_settings' === orddd_unique_settings || '' === orddd_unique_settings ) && 'on' === params.orddd_enable_time_slot ) {
					timeslots_enabled = 'on';
				}

				if ( -1 !== available_deliveries.indexOf( ',' ) ) {
					let available_deliveries_arr = available_deliveries.split( "," );
					available_deliveries_arr = available_deliveries_arr.filter( Boolean );

					let availability_str = '',
						availability_arr = '',
						is_added_as_specifc_date = 'no';

					if ( "on" === timeslots_enabled ) {
						for ( let i = 0; i <= available_deliveries_arr.length; i++ ) {

							// If the time slots are added for the specific dates or
							// if the current date is set as min date. It will display the time slots for that date.
							// Here we have added two condition for d-m-Y for and m-d-Y format because the specific dates
							// are added in m-d-Y format and min date as other. And as we have added min date as specific date,
							// We have added 2 conditions in if.
							// If not, then it will go in else and display the time slots for the weekday of the date.
							// is_added_as_specifc_date variable is set to no by default and if the current date passed in the function i.e
							// the date variable is added as specific date or it is min date the is_added_as_specifc_date variable will be set
							// to yes.
							if ( !tyche.orddd.is_variable_undefined( available_deliveries_arr[ i ] ) ) {
								availability_arr = available_deliveries_arr[ i ].split( "&gt;" );

								if ( -1 !== available_deliveries_arr[ i ].indexOf( d + '-' + ( m + 1 ) + '-' + y ) || -1 !== available_deliveries_arr[ i ].indexOf( dfm ) ) {
									availability_arr = available_deliveries_arr[ i ].split( "&gt;" );
									availability_str = availability_str + availability_arr[ 1 ] + "\n";
									is_added_as_specifc_date = 'yes';
								} else if (
									(
										( -1 !== available_deliveries_arr[ i ].indexOf( day ) || -1 !== available_deliveries_arr[ i ].indexOf( 'all' ) ) &&
										is_added_as_specifc_date == 'no'
									) || -1 !== available_deliveries_arr[ i ].indexOf( 'available_slots' )
								) {
									availability_arr = available_deliveries_arr[ i ].split( "&gt;" );
									availability_str = availability_str + availability_arr[ 1 ] + "\n";
								}
							}
						}
					} else {
						for ( let i = 0; i <= available_deliveries_arr.length; i++ ) {

							if ( !tyche.orddd.is_variable_undefined( available_deliveries_arr[ i ] ) ) {
								availability_arr = available_deliveries_arr[ i ].split( "&gt;" );
								availability_str = availability_arr[ 1 ];

								if ( '' !== availability_arr[ 0 ] && ( -1 !== available_deliveries_arr[ i ].indexOf( ( m + 1 ) + '-' + d + '-' + y ) ) ) {
									availability_str = availability_arr[ 1 ];
									break;
								} else if ( '' !== availability_arr[ 0 ] && ( -1 !== available_deliveries_arr[ i ].indexOf( day ) ) ) {
									availability_str = availability_arr[ 1 ];
									break;
								}
							}
						}
					}

					if ( 'on' !== orddd_enable_availability_display ) {
						availability_str = '';
					}

					if ( 0 === jQuery( '#' + field_name ).length && 0 === jQuery( 'input[id^=' + field_name + ']' ).length ) {
						return [ true, 'undefined ui-datepicker-unselectable available-deliveries', availability_str ];
					} else {
						return [ true, 'available-deliveries', availability_str ];
					}
				}

				if ( 'on' !== orddd_enable_availability_display ) {
					available_deliveries = '';
				}

				if ( 0 === jQuery( '#' + field_name ).length && 0 === jQuery( 'input[id^=' + field_name + ']' ).length ) {
					return [ true, 'undefined ui-datepicker-unselectable available-deliveries', available_deliveries ];
				} else {
					return [ true, 'available-deliveries', available_deliveries ];
				}
			} else {
				return [ true ];
			}
		},

		/**
		 * The function is called for each day in the datepicker before it is displayed.
		 *
		 * @function chd
		 * @param {object} date - date to be checked
		 * @returns {array} Returns an array
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		chd: function( params, date ) {
			let nW = tyche.orddd.dwd( params, date );

			if ( true === nW[ 0 ] ) {
				let holiday = tyche.orddd.nd( params, date );
				if ( false === holiday[ 0 ] ) {
					return holiday;
				} else {
					return tyche.orddd.pd( params, date );
				}
			}

			return nW;
		},

		/**
		 * This function is called to find the end date to be set in the calendar.
		 *
		 * @function ad
		 * @param {object} dateObj
		 * @param {number} numDays - number of dates to choose
		 * @returns {number} returns the end date to be set in the calendar
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		ad: function( dateObj, numDays ) {
			return dateObj.setDate( dateObj.getDate() + ( numDays - 1 ) );
		},

		/**
		 * This function is called to find the difference between the two dates.
		 *
		 * @function gd
		 * @param {string|number} date1 - start date
		 * @param {string|number} date2 - end date
		 * @param {string} interval - days
		 * @returns {number} returns the number between two dates.
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		gd: function( date1, date2, interval ) {
			let second = 1000,
				minute = second * 60,
				hour = minute * 60,
				day = hour * 24,
				week = day * 7;

			date1 = new Date( date1 ).getTime();
			date2 = ( 'now' === date2 ) ? new Date().getTime() : new Date( date2 ).getTime();

			let timediff = date2 - date1;
			if ( isNaN( timediff ) ) {
				return NaN;
			}

			switch ( interval ) {
				case "years":
					return date2.getFullYear() - date1.getFullYear();
				case "months":
					return ( ( date2.getFullYear() * 12 + date2.getMonth() ) - ( date1.getFullYear() * 12 + date1.getMonth() ) );
				case "weeks":
					return Math.floor( timediff / week );
				case "days":
					return ( Math.floor( timediff / day ) ) + 1;
				case "hours":
					return Math.floor( timediff / hour );
				case "minutes":
					return Math.floor( timediff / minute );
				case "seconds":
					return Math.floor( timediff / second );
				default:
					return undefined;
			}
		},

		/**
		 * This function is called to find the end date to be set in the calendar.
		 *
		 * @function sp
		 * @returns returns true if passed date is specific date else false
		 * @since 8.x
		 * @since Updated 9.28.3
		 */

		sp: function( params, date ) {
			let m = date.getMonth(),
				d = date.getDate(),
				y = date.getFullYear();

			let specific_dates = tyche.orddd.orddd_get_specific_dates( params ),
				deliveryDates = JSON.parse( '[' + specific_dates + ']' );

			for ( let ii = 0; ii < deliveryDates.length; ii++ ) {
				if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, deliveryDates ) ) {
					return [ true ];
				}
			}
			return [ false ];
		},

		/**
		 * This function is called when Same day or Next day is enabled.
		 *
		 * @function maxdt
		 * @returns {object} returns max date, min date and number of months.
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		maxdt: function( params, date, inst ) {

			// Added to not translate the calendar when the site is translated using Google Translator.
			if ( tyche.orddd.is_variable_valid( inst ) ) {
				inst.dpDiv.addClass( 'notranslate' );
			}

			let if_subscription = "no",
				min_date = new Date(),
				noOfDaysToFind = 0,
				account_params = tyche.orddd.get_account_params();

			if ( 'on' === params.orddd_subscriptions_settings ) {
				let orddd_number_of_dates_for_subscription = ( tyche.orddd.is_user_on_account_page() ) ? account_params.orddd_number_of_dates_for_subscription : params.orddd_number_of_dates_for_subscription,
					orddd_start_date_for_subscription = ( tyche.orddd.is_user_on_account_page() ) ? account_params.orddd_start_date_for_subscription : params.orddd_start_date_for_subscription;

				if ( tyche.orddd.is_variable_valid( orddd_start_date_for_subscription ) ) {
					let start_date = orddd_start_date_for_subscription;

					if ( tyche.orddd.is_variable_valid( start_date ) ) {
						let split_date = start_date.split( '-' );
						min_date = new Date( split_date[ 1 ] + '/' + split_date[ 0 ] + '/' + split_date[ 2 ] );
					}

					noOfDaysToFind = parseInt( orddd_number_of_dates_for_subscription );

					if ( !tyche.orddd.is_date_valid( min_date ) ) {
						min_date = new Date();
					}

					if ( isNaN( noOfDaysToFind ) || 0 === noOfDaysToFind ) {
						noOfDaysToFind = 1000;
					}

					if_subscription = 'yes';
				}

				if ( undefined !== jQuery( "#renewal_delivery_date" ).val() ) {

					let renewal_date = jQuery( "#renewal_delivery_date" ).val(),
						split_date = renewal_date.split( '-' ),
						min_date = new Date( split_date[ 1 ] + '/' + split_date[ 0 ] + '/' + split_date[ 2 ] );

					if ( !tyche.orddd.is_date_valid( min_date ) ) {
						min_date = new Date();
					}

					if_subscription = 'yes';
				}
			}

			if ( 'no' === if_subscription ) {

				var current_date = tyche.orddd.orddd_get_current_day( params );
				if( current_date != '' && typeof( current_date ) != 'undefined' ) {
					var split_current_date = current_date.split( '-' );
					var current_day = new Date ( split_current_date[ 1 ] + '/' + split_current_date[ 0 ] + '/' + split_current_date[ 2 ]);
				} else {
					var current_day = new Date();
				}

				min_date = new Date();

				let delay_date = tyche.orddd.orddd_get_min_date( params );
				if ( tyche.orddd.is_variable_valid( delay_date ) ) {
					let split_delay_date = delay_date.split( '-' );
					min_date = new Date( split_delay_date[ 1 ] + '/' + split_delay_date[ 0 ] + '/' + split_delay_date[ 2 ] );
				}

				if ( "on" !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery && "on" === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) {
					if ( min_date.getTime() === current_day.getTime() ) {
						min_date.setDate( min_date.getDate() + 1 );
					}
				} else if ( tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery ) && tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) ) {
					if ( 'on' !== params.orddd_same_day_delivery && 'on' === params.orddd_next_day_delivery ) {
						if ( min_date.getTime() === current_day.getTime() ) {
							min_date.setDate( min_date.getDate() + 1 );
						}
					}
				}

				noOfDaysToFind = tyche.orddd.orddd_get_number_of_dates( params );

				if ( !tyche.orddd.is_date_valid( min_date ) ) {
					min_date = new Date();
				}

				if ( isNaN( noOfDaysToFind ) || 0 === noOfDaysToFind ) {
					noOfDaysToFind = 1000;
				}
			}

			min_date = tyche.orddd.same_day_next_day_to_set( params, min_date );

			if ( !tyche.orddd.is_variable_valid( min_date ) ) {
				let delay_date = tyche.orddd.orddd_get_current_day( params );

				min_date = new Date();
				if ( tyche.orddd.is_variable_valid( delay_date ) ) {
					let split_current_date = delay_date.split( '-' );
					min_date = new Date( split_current_date[ 1 ] + '/' + split_current_date[ 0 ] + '/' + split_current_date[ 2 ] );
				}

				if ( "on" !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery && "on" === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) {
					min_date.setDate( min_date.getDate() + 1 );
				} else if ( tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery ) && tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) ) {
					if ( 'on' !== params.orddd_same_day_delivery && 'on' === params.orddd_next_day_delivery ) {
						min_date.setDate( min_date.getDate() + 1 );
					}
				}

				if ( !tyche.orddd.is_date_valid( min_date ) ) {
					min_date = new Date();
				}
			}

			date = new Date();
			let start = ( min_date.getMonth() + 1 ) + "/" + min_date.getDate() + "/" + min_date.getFullYear(),
				start_date = new Date( min_date ),
				start_month = min_date.getMonth() + 1,
				start_year = min_date.getFullYear(),
				end_date = new Date( tyche.orddd.ad( min_date, noOfDaysToFind ) ),
				start_day = date.getDay();

			if ( "1" === params.dates_from_current_week ) {
				var last_day_of_week = new Date( tyche.orddd.ad( new Date(), ( 7 - start_day ) ) );

				if ( end_date > last_day_of_week ) {
					end_date = new Date( last_day_of_week );
				}
			}
			let end = ( end_date.getMonth() + 1 ) + "/" + end_date.getDate() + "/" + end_date.getFullYear();

			let specific_max_date = start,
				specific_dates = tyche.orddd.orddd_get_specific_dates( params );

			if ( tyche.orddd.is_variable_valid( specific_dates ) ) {
				let deliveryDates = JSON.parse( '[' + specific_dates + ']' ),
					specific_date = '';

				for ( let ii = 0; ii < deliveryDates.length; ii++ ) {
					if ( tyche.orddd.is_variable_valid( [ deliveryDates, ii ] ) ) {
						let split = deliveryDates[ ii ].split( '-' );
						specific_date = split[ 0 ] + '/' + split[ 1 ] + '/' + split[ 2 ];
					}

					let diff = tyche.orddd.gd( specific_max_date, specific_date, 'days' );
					if ( diff >= 0 && ii < noOfDaysToFind ) {
						specific_max_date = specific_date;
					}
				}
			}

			let loopCounter = tyche.orddd.gd( start, end, 'days' ),
				prev = min_date,
				new_l_end, is_holiday, l_end, l_start,
				ex_limit = 0;

			if ( loopCounter <= 0 ) {
				new_l_end = new Date( end );
				l_end = new Date( end );
			}

			for ( let i = 1; i <= loopCounter; i++ ) {
				ex_limit++;

				l_start = new Date( start );
				l_end = new Date( end );
				new_l_end = l_end;

				let new_date = new Date( tyche.orddd.ad( l_start, i ) ),
					day = 'orddd_weekday_' + new_date.getDay(),
					day_check = tyche.orddd.orddd_day_check( params, day ),
					is_holiday = tyche.orddd.nd( params, new_date ),
					is_specific = tyche.orddd.sp( params, new_date ),
					increment_date = false;

				if ( true !== is_holiday[ 0 ] ) {
					increment_date = true;
				} else if ( 'checked' !== day_check && false === is_specific[ 0 ] ) {
					increment_date = true;
				}

				if ( increment_date ) {
					new_l_end = l_end = new Date( tyche.orddd.ad( l_end, 2 ) );
					end = ( l_end.getMonth() + 1 ) + "/" + l_end.getDate() + "/" + l_end.getFullYear();
					loopCounter = tyche.orddd.gd( start, end, 'days' );
				}

				if ( ex_limit >= 365 ) { // This check is to break infinite execution of this loop.
					break;
				}
			}

			let maxMonth = new_l_end.getMonth() + 1,
				maxYear = new_l_end.getFullYear(),
				number_of_months = parseInt( params.orddd_number_of_months );

			let minDate = '',
				maxDate = '',
				numberOfMonths = number_of_months;

			if ( !tyche.orddd.is_admin_user() ) {
				minDate = new Date( start );
				maxDate = l_end;
				numberOfMonths: number_of_months;
			}

			return {
				minDate,
				maxDate,
				numberOfMonths
			}
		},

		/**
		 * This function is called just before the datepicker is displayed.
		 *
		 * @function avd
		 * @returns {object} options object to update the datepicker
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		avd: function( params, date, inst ) {

			// Added to not translate the calendar when the site is translated using Google Translator.
			if ( tyche.orddd.is_variable_valid( inst ) ) {
				inst.dpDiv.addClass( 'notranslate' );
			}

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				orddd_unique_settings = params.orddd_unique_custom_settings,
				if_subscription = 'no',
				current_date = tyche.orddd.orddd_get_current_day( params ),
				current_day = new Date(),
				current_day_to_check = new Date(),
				noOfDaysToFind = 0;

			if ( tyche.orddd.is_variable_valid( current_date ) ) {
				let split_current_date = current_date.split( '-' );
				current_day = new Date( split_current_date[ 1 ] + '/' + split_current_date[ 0 ] + '/' + split_current_date[ 2 ] );
				current_day_to_check = new Date( split_current_date[ 1 ] + '/' + split_current_date[ 0 ] + '/' + split_current_date[ 2 ] );
			}

			let holidays_str = tyche.orddd.orddd_get_holidays( params ),
				lockout_days = tyche.orddd.orddd_get_lockout_days( params ),
				specific_dates = tyche.orddd.orddd_get_specific_dates( params ),
				disabledDays = JSON.parse( '[' + holidays_str + ']' ),
				bookedDays = JSON.parse( "[" + lockout_days + "]" ),
				holidays = [],
				deliveryDates = JSON.parse( '[' + specific_dates + ']' ),
				all_common_days_disabled = tyche.orddd.orddd_common_days_disabled( params );

			for ( let i = 0; i < disabledDays.length; i++ ) {
				if ( tyche.orddd.is_variable_valid( [ disabledDays, i ] ) ) {
					let holidays_array = disabledDays[ i ].split( ":" );
					holidays[ i ] = holidays_array[ 1 ];
				}
			}

			let specific_dates_enabled = tyche.orddd.orddd_specific_dates_enabled( params ),
				renewal_date = new Date(),
				subscription_date = new Date(),
				delay_days = new Date(),
				delay_date = '',
				account_params = tyche.orddd.get_account_params();

			let orddd_start_date_for_subscription = ( tyche.orddd.is_user_on_account_page() ) ? account_params.orddd_start_date_for_subscription : params.orddd_start_date_for_subscription,
				orddd_number_of_dates_for_subscription = ( tyche.orddd.is_user_on_account_page() ) ? account_params.orddd_number_of_dates_for_subscription : params.orddd_number_of_dates_for_subscription;


			if ( 'on' === params.orddd_subscriptions_settings ) {

				noOfDaysToFind = parseInt( params.orddd_number_of_dates_for_subscription );

				if ( tyche.orddd.is_variable_valid( orddd_start_date_for_subscription ) && tyche.orddd.is_variable_valid( orddd_number_of_dates_for_subscription ) ) {

					let start_date = orddd_start_date_for_subscription;

					if ( tyche.orddd.is_variable_valid( start_date ) ) {
						let split_date = start_date.split( '-' );
						delay_days = new Date( split_date[ 1 ] + '/' + split_date[ 0 ] + '/' + split_date[ 2 ] );
					}

					if ( !tyche.orddd.is_date_valid( delay_days ) ) {
						delay_days = new Date();
						delay_days.setDate( delay_days.getDate() + 1 );
					}

					if ( isNaN( noOfDaysToFind ) || 0 === noOfDaysToFind ) {
						noOfDaysToFind = 1000;
					}

					subscription_date.setDate( delay_days.getDate() );
					renewal_date = new Date( tyche.orddd.ad( subscription_date, noOfDaysToFind ) );

					if_subscription = 'yes';
				}

				if ( !tyche.orddd.is_variable_undefined( jQuery( "#renewal_delivery_date" ).val() ) ) {

					let renewal = jQuery( "#renewal_delivery_date" ).val();
					let split_date = renewal.split( '-' );
					delay_days = new Date( split_date[ 1 ] + '/' + split_date[ 0 ] + '/' + split_date[ 2 ] );

					if ( !tyche.orddd.is_date_valid( delay_days ) ) {
						delay_days = new Date();
						delay_days.setDate( delay_days.getDate() + 1 );
					}

					subscription_date.setDate( delay_days.getDate() );
					renewal_date = new Date( tyche.orddd.ad( subscription_date, noOfDaysToFind ) );

					if_subscription = 'yes';
				}

				if ( tyche.orddd.is_user_on_account_page() && undefined !== tyche.orddd.get_account_params().orddd_my_account_default_date ) {

					let renewal = tyche.orddd.orddd_get_min_date( params ),
						split_date = renewal.split( '-' );

					delay_days = new Date( split_date[ 1 ] + '/' + split_date[ 0 ] + '/' + split_date[ 2 ] );
					if ( !tyche.orddd.is_date_valid( delay_days ) ) {
						delay_days = new Date();
						delay_days.setDate( delay_days.getDate() + 1 );
					}

					subscription_date.setDate( delay_days.getDate() );
					renewal_date = new Date( tyche.orddd.ad( subscription_date, noOfDaysToFind ) );
					if_subscription = 'yes';
				}
			}

			if ( 'no' === if_subscription ) {

				delay_date = tyche.orddd.orddd_get_min_date( params );

				if ( undefined !== inst && 'e_pickupdate' === inst.id ) {
					delay_date = jQuery( "#orddd_pickup_min_date" ).val();
				}

				delay_days = current_day;

				if ( tyche.orddd.is_variable_valid( delay_date ) ) {
					let split_date = delay_date.split( '-' );
					delay_days = new Date( split_date[ 1 ] + '/' + split_date[ 0 ] + '/' + split_date[ 2 ] );
				}

				noOfDaysToFind = tyche.orddd.orddd_get_number_of_dates( params );

				if ( !tyche.orddd.is_date_valid( delay_days ) ) {
					delay_days = new Date();
					delay_days.setDate( delay_days.getDate() + 1 );
				}

				if ( isNaN( noOfDaysToFind ) || 0 === noOfDaysToFind ) {
					noOfDaysToFind = 1000;
				}

				if ( !tyche.orddd.is_variable_undefined( bookedDays ) && bookedDays.length > 0 ) {
					noOfDaysToFind = noOfDaysToFind + parseInt( bookedDays.length );
				}
			}

			// re-calculate the Minimum Delivery time (in days): to include weekdays that are disabled for delivery
			if ( 'yes' !== params.orddd_disable_for_delivery_days ) {

				let limit = 0;
				if ( tyche.orddd.is_variable_valid( delay_date ) ) {

					if ( 'on' === params.orddd_enable_shipping_days ) {

						if ( 'yes' !== all_common_days_disabled ) {
							let delay_weekday = delay_days.getDay();
							for ( let j = delay_weekday;; j++ ) {
								limit++;

								let day = 'orddd_weekday_' + delay_weekday;
								let day_check = tyche.orddd.orddd_day_check( params, day ),
									dm = delay_days.getMonth(),
									dd = delay_days.getDate(),
									dy = delay_days.getFullYear();

								if ( '' === day_check && -1 === jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, deliveryDates ) ) {
									delay_days.setDate( delay_days.getDate() + 1 );
									delay_weekday = delay_days.getDay();
								} else {
									break;
								}

								if ( limit >= 365 ) {
									break;
								}
							}
						}

						let current_date_to_set = tyche.orddd.orddd_get_current_date_set( params );
						current_day_to_check = new Date();

						if ( tyche.orddd.is_variable_valid( current_date_to_set ) ) {
							let split_current_date_to_check = current_date_to_set.split( '-' );
							current_day_to_check = new Date( split_current_date_to_check[ 1 ] + '/' + split_current_date_to_check[ 0 ] + '/' + split_current_date_to_check[ 2 ] );
						}
					}
				}
			}

			let min_date_to_set = delay_days.getDate() + "-" + ( delay_days.getMonth() + 1 ) + "-" + delay_days.getFullYear();

			//jQuery( "#orddd_min_date_set" ).val( min_date_to_set );
			params = tyche.orddd.update_orddd_params( vendor_id, 'orddd_min_date_set', min_date_to_set );

			let current_day_to_set = current_day_to_check.getDate() + "-" + ( current_day_to_check.getMonth() + 1 ) + "-" + current_day_to_check.getFullYear();

			if ( 'global_settings' !== orddd_unique_settings && '' !== orddd_unique_settings ) {
				params = tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_current_date_set' ], current_day_to_set );
			} else {
				params = tyche.orddd.update_orddd_params( vendor_id, 'orddd_current_date_set', current_day_to_set );
			}

			let todays_date = new Date(),
				t_year = todays_date.getFullYear(),
				t_month = todays_date.getMonth() + 1,
				t_day = todays_date.getDate(),
				t_month_days = new Date( t_year, t_month, 0 ).getDate(),
				start_date = new Date( delay_days ),
				start = ( delay_days.getMonth() + 1 ) + "/" + delay_days.getDate() + "/" + delay_days.getFullYear(),
				start_month = delay_days.getMonth() + 1,
				start_year = delay_days.getFullYear(),
				start_day = todays_date.getDay(),
				end_date = new Date( tyche.orddd.ad( delay_days, noOfDaysToFind ) );

			if ( "1" === params.dates_from_current_week ) {
				let last_day_of_week = new Date( tyche.orddd.ad( new Date(), ( 7 - start_day ) ) );

				if ( end_date > last_day_of_week ) {
					end_date = new Date( last_day_of_week );
				}
			}

			if ( 'on' === params.orddd_subscriptions_settings && "undefined" !== typeof orddd_number_of_dates_for_subscription && end_date > renewal_date ) {
				end_date = renewal_date;
			}

			let end = ( end_date.getMonth() + 1 ) + "/" + end_date.getDate() + "/" + end_date.getFullYear(),
				specific_max_date = start,
				m = todays_date.getMonth(),
				d = todays_date.getDate(),
				y = todays_date.getFullYear(),
				currentdt = m + '-' + d + '-' + y;

			let dt = new Date(),
				today = dt.getMonth() + '-' + dt.getDate() + '-' + dt.getFullYear(),
				specific_date = new Date();

			if ( tyche.orddd.is_variable_valid( specific_dates ) ) {

				for ( let ii = 0; ii < deliveryDates.length; ii++ ) {
					if ( tyche.orddd.is_variable_valid( [ deliveryDates, ii ] ) ) {
						let split = deliveryDates[ ii ].split( '-' ),
							specific_date = split[ 0 ] + '/' + split[ 1 ] + '/' + split[ 2 ];
					}

					let diff = tyche.orddd.gd( specific_max_date, specific_date, 'days' );
					if ( diff >= 0 && ii < noOfDaysToFind ) {
						specific_max_date = specific_date;
					}
				}
			}

			let loopCounter = tyche.orddd.gd( start, end, 'days' ),
				prev = delay_days,
				new_l_end, is_holiday, l_end, l_start,
				ex_limit = 0;


			if ( loopCounter <= 0 ) {
				l_end = new_l_end = new Date( end );
			}

			for ( var i = 1; i <= loopCounter; i++ ) {
				ex_limit++;

				l_start = new Date( start );
				l_end = new Date( end );
				new_l_end = l_end;

				let new_date = new Date( tyche.orddd.ad( l_start, i ) ),
					day = 'orddd_weekday_' + new_date.getDay(),
					day_check = tyche.orddd.orddd_day_check( params, day ),
					is_specific = tyche.orddd.sp( params, new_date ), // If specific date enable or not for this date.
					is_holiday = tyche.orddd.nd( params, new_date ), // If holiday enable or not for this date.
					increment_date = false;

				if ( true !== is_holiday[ 0 ] ) {
					increment_date = true;
				} else if ( 'checked' !== day_check && false === is_specific[ 0 ] ) {
					increment_date = true;
				}

				if ( 'on' === params.orddd_subscriptions_settings && "undefined" !== typeof orddd_number_of_dates_for_subscription ) {
					break;
				}

				if ( increment_date ) {
					new_l_end = l_end = new Date( tyche.orddd.ad( l_end, 2 ) );
					end = ( l_end.getMonth() + 1 ) + "/" + l_end.getDate() + "/" + l_end.getFullYear();
					loopCounter = tyche.orddd.gd( start, end, 'days' );
				}

				if ( ex_limit >= 365 ) { // This check is to break infinite execution of this loop.
					break;
				}
			}

			let maxMonth = new_l_end.getMonth() + 1,
				maxYear = new_l_end.getFullYear(),
				number_of_months = parseInt( params.orddd_number_of_months );

			let minDate = '',
				maxDate = '',
				numberOfMonths = number_of_months;

			if ( !tyche.orddd.is_admin_user() ) {

				return {
					minDate: new Date(start),
					maxDate: l_end,
					numberOfMonths: number_of_months
				};

			}

			return {
				minDate,
				maxDate,
				numberOfMonths
			}
		},

		/**
		 * @since 9.28.3
		 */
		orddd_on_close: function( params, dateStr, inst ) {
			let vendor_id = tyche.orddd.get_vendor_id( params ),
				shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id ),
				field_name = params.orddd_field_name;

			if ( tyche.orddd.is_variable_valid( dateStr ) ) {

				let monthValue = inst.selectedMonth + 1,
					dayValue = inst.selectedDay,
					yearValue = inst.selectedYear,
					all = dayValue + "-" + monthValue + "-" + yearValue;

				let hourValue = jQuery( ".ui_tpicker_time" ).html();
				jQuery( "#orddd_time_settings_selected_" + vendor_id ).val( hourValue );
				
				let orddd_show_datepicker = params.orddd_show_datepicker;
				if( 'global_settings' !== params.orddd_unique_custom_settings ) {
					orddd_show_datepicker = params.custom_settings.orddd_show_datepicker;
				}
				// If "Clear" gets clicked, then really clear it
				if ( 'datetimepicker' !== orddd_show_datepicker && jQuery( '#ui-datepicker-div' ).html().indexOf( 'ui-datepicker-close ui-state-default ui-priority-primary ui-corner-all ui-state-hover' ) > -1 ) {
					jQuery( document ).trigger( "orddd_on_clear_text" );

					jQuery( '#' + field_name ).val( '' );
					jQuery( '#h_deliverydate_' + vendor_id ).val( '' );
					jQuery( '#orddd_time_slot_' + vendor_id ).prepend( "<option value=\"select\">" + params.selectText + "</option>" );
					jQuery( '#orddd_time_slot_' + vendor_id ).children( "option:not(:first)" ).remove();
					jQuery( '#orddd_time_slot_' + vendor_id ).attr( "disabled", "disabled" );

					if ( params.orddd_is_cart ) {
						jQuery( '#orddd_time_slot_' + vendor_id ).attr( "style", "cursor: not-allowed !important;max-width:300px" );
					} else {
						jQuery( '#orddd_time_slot_' + vendor_id ).attr( "style", "cursor: not-allowed !important" );
					}

					jQuery( '#orddd_time_slot_' + vendor_id + '_field').css( {
						opacity: "0.5"
					} );

					jQuery( "body" ).trigger( "update_checkout" );

					if ( 'on' === params.orddd_delivery_date_on_cart_page  && params.orddd_is_cart ) {
						jQuery( '#hidden_e_deliverydate_' + vendor_id ).val( jQuery( '#' + field_name ).val() );
						jQuery( '#hidden_h_deliverydate_' + vendor_id ).val( all );
						jQuery( '#hidden_timeslot_' + vendor_id ).val( jQuery( '#orddd_time_slot_' + vendor_id ).find( ":selected" ).val() );
						jQuery( "#hidden_shipping_method" ).val( shipping_method );
						jQuery( "#hidden_shipping_class" ).val( params.orddd_shipping_class_settings_to_load );
						jQuery( "#hidden_location_" + vendor_id ).val( jQuery( "#orddd_locations_" + vendor_id ).find( ":selected" ).val() );
						jQuery( "body" ).trigger( "wc_update_cart" );
					}
				}
			}

			jQuery( '#' + field_name ).blur();
		},

		/**
		 * Decodes the html entities for currency symbol.
		 *
		 * @function decodeHtml
		 * @param {string} html - String to decode
		 * @returns {string} Decoded string.
		 * @since 8.0
		 * @since Updated 9.28.3
		 */
		decodeHtml: function( html ) {
			let txt = document.createElement( "textarea" );
			txt.innerHTML = html;
			return txt.value;
		},

		/**
		 * Load the time slots in the time slot dropdown on select of date
		 *
		 * @function orddd_load_time_slots
		 * @param {string} response returned from the ajax call
		 * @since 8.
		 */
		orddd_load_time_slots: function( params, response ) {
			let vendor_id = tyche.orddd.get_vendor_id( params ),
				orddd_time_slots = response.split( "//" ),
				selected_value = '';

			orddd_time_slots = orddd_time_slots.filter( Boolean );

			jQuery( '#orddd_time_slot_' + vendor_id ).empty();

			for ( let i = 0; i < orddd_time_slots.length; i++ ) {
				let time_slot_to_display = orddd_time_slots[ i ].split( "_" );
				if( 'select' === time_slot_to_display[ 0 ].replace( /\s/g, '' ) ) {
					time_slot_to_display[ 0 ] = '';
				}
				if ( '' === time_slot_to_display[ 0 ] ) {
					jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
						value: "",
						selected: "selected"
					} ).text( params.selectText ) );
					selected_value = orddd_time_slots[ i ];
				} else if ( 'asap' === time_slot_to_display[ 0 ] ) {
					if ( tyche.orddd.is_variable_valid( time_slot_to_display[ 3 ] ) ) {
						let time_slot_charges = tyche.orddd.decodeHtml( time_slot_to_display[ 2 ] );
						jQuery( '#orddd_time_slot_' + vendor_id + ' option:selected' ).removeAttr( 'selected' );
						jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
							value: time_slot_to_display[ 0 ],
							selected: "selected"
						} ).text( params.asapText + time_slot_charges ) );
						selected_value = time_slot_to_display[ 0 ];
					} else {
						let time_slot_charges = tyche.orddd.decodeHtml( time_slot_to_display[ 2 ] );
						if ( '/' === time_slot_charges ) {
							time_slot_charges = '';
						}
						jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
							value: time_slot_to_display[ 0 ]
						} ).text( params.asapText + time_slot_charges ) );
					}
				} else if ( 'NA' === time_slot_to_display[ 0 ] ) {
					if ( tyche.orddd.is_variable_valid( time_slot_to_display[ 3 ] ) ) {
						jQuery( '#orddd_time_slot_' + vendor_id + ' option:selected' ).removeAttr( "selected" );
						jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
							value: time_slot_to_display[ 0 ],
							selected: "selected"
						} ).text( params.NAText ) );
						selected_value = time_slot_to_display[ 0 ];
					} else {
						jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
							value: time_slot_to_display[ 0 ]
						} ).text( params.NAText ) );
					}
				} else if ( tyche.orddd.is_variable_valid( time_slot_to_display[ 3 ] ) ) {
					jQuery( '#orddd_time_slot_' + vendor_id + ' option:selected' ).removeAttr( "selected" );
					if ( tyche.orddd.is_variable_valid( time_slot_to_display[ 2 ] ) ) {
						let time_slot_charges = tyche.orddd.decodeHtml( time_slot_to_display[ 2 ] );
						if ( '/' === time_slot_charges ) {
							time_slot_charges = '';
						}
						jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
							value: time_slot_to_display[ 0 ],
							selected: "selected"
						} ).text( time_slot_to_display[ 1 ] + " " + time_slot_charges ) );
					} else {
						jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
							value: time_slot_to_display[ 0 ],
							selected: "selected"
						} ).text( time_slot_to_display[ 1 ] ) );
					}
					selected_value = time_slot_to_display[ 0 ];
				} else {
					if ( tyche.orddd.is_variable_valid( time_slot_to_display[ 2 ] ) ) {
						let time_slot_charges = tyche.orddd.decodeHtml( time_slot_to_display[ 2 ] );
						if ( '/' === time_slot_charges ) {
							time_slot_charges = '';
						}
						jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( "value", time_slot_to_display[ 0 ] ).text( time_slot_to_display[ 1 ] + " " + time_slot_charges ) );
					} else {
						jQuery( '#orddd_time_slot_' + vendor_id ).append( jQuery( "<option></option>" ).attr( "value", time_slot_to_display[ 0 ] ).text( time_slot_to_display[ 1 ] ) );
					}
				}
			}

			if ( 'on' === params.is_timeslot_list_view ) {
				tyche.orddd.orddd_load_time_slots_list( params );
			}
		},

		orddd_set_time_slider_range: function( params, is_custom, date, inst ) {
			let vendor_id = tyche.orddd.get_vendor_id( params ),
				monthValue = inst.selectedMonth + 1,
				dayValue = inst.selectedDay,
				yearValue = inst.selectedYear,
				all = dayValue + "-" + monthValue + "-" + yearValue,
				current_day = tyche.orddd.orddd_get_current_day( params ),
				min_date_set = params.orddd_min_date_set,
				min_date = tyche.orddd.orddd_get_min_date( params ),
				next_day = tyche.orddd.orddd_get_next_day( params ),
				min_hour = tyche.orddd.orddd_get_min_hour( params ),
				min_minute = tyche.orddd.orddd_get_min_minute( params ),
				max_hour_set = tyche.orddd.orddd_get_max_hour_set( params ),
				max_mins_set = tyche.orddd.orddd_get_max_mins_set( params ),
				min_hour_set = tyche.orddd.orddd_get_min_hour_set( params ),
				min_mins_set = tyche.orddd.orddd_get_min_mins_set( params ),
				time_format = params.orddd_delivery_time_format,
				is_min_hour_set = 'no',
				hour_time = 0;

			if ( 'no' === is_custom ) {
				if ( ( ( all === current_day || all === min_date_set ) && ( 'on' !== params.orddd_same_day_delivery && 'on' !== params.orddd_next_day_delivery ) ) ||
					( all === current_day && ( 'on' === params.orddd_same_day_delivery || 'on' === params.orddd_next_day_delivery ) ) ||
					( all === next_day && next_day === min_date && 'on' === params.orddd_next_day_delivery )
				) {
					is_min_hour_set = 'yes';
				}
			} else if ( 'yes' === is_custom ) {
				if ( ( ( all === current_day || all === min_date_set ) && ( 'on' !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery && 'on' !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) ) ||
					( all === current_day && ( 'on' === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery || 'on' !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) ) ||
					( all === next_day && next_day === min_date && 'on' === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery )
				) {
					is_min_hour_set = 'yes';
				}
			}

			if ( !tyche.orddd.is_variable_undefined( inst.id ) ) {
				jQuery( '#h_deliverydate_' + vendor_id ).val( all );

				let tp_inst = jQuery.datepicker._get( inst, "timepicker" ),
					orddd_disable_minimum_delivery_time_slider = params.orddd_disable_minimum_delivery_time_slider;

				if ( 'yes' !== orddd_disable_minimum_delivery_time_slider ) {
					if ( 'yes' === is_min_hour_set ) {

						hour_time = 0;

						if ( !tyche.orddd.is_variable_undefined( tp_inst ) ) {

							let split = tp_inst.formattedTime.split( ":" );
							hour_time = parseInt( split[ 0 ] );

							if ( '1' === time_format && -1 !== split[ 1 ].indexOf( 'PM' ) && 12 !== parseInt( split[ 0 ] ) ) {
								hour_time = parseInt( split[ 0 ] ) + 12;
							}
						}

						inst.settings.hourMin = parseInt( min_hour );
						tp_inst._defaults.hourMin = parseInt( min_hour );
						inst.settings.minuteMin = parseInt( min_mins_set );
						tp_inst._defaults.minuteMin = parseInt( min_mins_set );

						if ( hour_time === parseInt( min_hour ) ) {
							inst.settings.minuteMin = parseInt( min_minute );
							tp_inst._defaults.minuteMin = parseInt( min_minute );
							inst.settings.minuteMax = 59;
							tp_inst._defaults.minuteMax = 59;
						}

						tp_inst._limitMinMaxDateTime( inst, true );
					} else {

						hour_time = 0;
						if ( !tyche.orddd.is_variable_undefined( tp_inst ) ) {
							let split = tp_inst.formattedTime.split( ":" );
							hour_time = parseInt( split[ 0 ] );

							if ( '1' === time_format && !tyche.orddd.is_variable_undefined( split[ 1 ] ) && -1 !== split[ 1 ].indexOf( 'PM' ) && 12 !== parseInt( split[ 0 ] ) ) {
								hour_time = parseInt( split[ 0 ] ) + 12;
							}
						}

						inst.settings.hourMin = parseInt( min_hour_set );
						tp_inst._defaults.hourMin = parseInt( min_hour_set );
						inst.settings.minuteMin = 0;
						tp_inst._defaults.minuteMin = 0;
						inst.settings.minuteMax = 59;
						tp_inst._defaults.minuteMax = 59;


						if ( hour_time === parseInt( min_hour_set ) ) {
							inst.settings.minuteMin = parseInt( min_mins_set );
							tp_inst._defaults.minuteMin = parseInt( min_mins_set );
							inst.settings.minuteMax = 59;
							tp_inst._defaults.minuteMax = 59;
						} else if ( hour_time === parseInt( max_hour_set ) ) {
							inst.settings.minuteMax = parseInt( max_mins_set );
							tp_inst._defaults.minuteMax = parseInt( max_mins_set );
						}

						tp_inst.hourMinOriginal = null;
						tp_inst._limitMinMaxDateTime( inst, true );
					}
				} else {
					if ( !tyche.orddd.is_variable_undefined( tp_inst ) ) {

						let split = tp_inst.formattedTime.split( ":" );
						hour_time = parseInt( split[ 0 ] );

						if ( '1' === time_format && -1 !== split[ 1 ].indexOf( 'PM' ) && 12 !== parseInt( split[ 0 ] ) ) {
							hour_time = parseInt( split[ 0 ] ) + 12;
						}
					}
					inst.settings.hourMin = parseInt( min_hour_set );
					tp_inst._defaults.hourMin = parseInt( min_hour_set );
					inst.settings.minuteMin = 0;
					tp_inst._defaults.minuteMin = 0;
					tp_inst._limitMinMaxDateTime( inst, true );
				}

				jQuery.datepicker._updateDatepicker( inst );
			} else if ( !tyche.orddd.is_variable_undefined( inst.inst.id ) ) {

				monthValue = inst.inst.currentMonth + 1;
				dayValue = inst.inst.currentDay;
				yearValue = inst.inst.currentYear;
				all = dayValue + "-" + monthValue + "-" + yearValue;

				jQuery( '#h_deliverydate_' + vendor_id ).val( all );

				if ( 'no' === is_custom ) {
					if ( ( ( all === current_day || all === min_date_set ) && ( 'on' !== params.orddd_same_day_delivery && 'on' !== params.orddd_next_day_delivery ) ) ||
						( all === current_day && ( 'on' === params.orddd_same_day_delivery || 'on' === params.orddd_next_day_delivery ) ) ||
						( all === next_day && next_day === min_date && 'on' === params.orddd_next_day_delivery )
					) {
						is_min_hour_set = 'yes';
					}
				} else if ( 'yes' === is_custom ) {
					if ( ( ( all === current_day || all === min_date_set ) && ( 'on' !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery && 'on' !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) ) ||
						( all === current_day && ( 'on' === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery || 'on' !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) ) ||
						( all === next_day && next_day === min_date && 'on' === params.orddd_next_day_delivery )
					) {
						is_min_hour_set = 'yes';
					}
				}

				let tp_inst = jQuery.datepicker._get( inst.inst, "timepicker" );

				if ( 'yes' === is_min_hour_set ) {

					hour_time = 0;
					if ( !tyche.orddd.is_variable_undefined( inst ) ) {
						let split = inst.formattedTime.split( ":" );
						hour_time = parseInt( split[ 0 ] );

						if ( '1' === time_format && -1 !== split[ 1 ].indexOf( 'PM' ) && 12 !== parseInt( split[ 0 ] ) ) {
							hour_time = parseInt( split[ 0 ] ) + 12;
						}
					}

					if ( hour_time === parseInt( min_hour ) ) {
						inst._defaults.minuteMin = parseInt( min_minute );
						inst.inst.settings.minuteMin = parseInt( min_minute );
						tp_inst._defaults.minuteMin = parseInt( min_minute );

						inst._defaults.minuteMax = 59;
						inst.inst.settings.minuteMax = 59;
						tp_inst._defaults.minuteMax = 59;
						tp_inst._limitMinMaxDateTime( inst.inst, true );
					} else {
						if ( hour_time === parseInt( max_hour_set ) ) {
							inst._defaults.minuteMin = 0;
							inst.inst.settings.minuteMin = 0;
							tp_inst._defaults.minuteMin = 0;

							inst._defaults.minuteMax = parseInt( max_mins_set );
							inst.inst.settings.minuteMax = parseInt( max_mins_set );
							tp_inst._defaults.minuteMax = parseInt( max_mins_set );

							tp_inst._limitMinMaxDateTime( inst.inst, true );
						} else {
							inst._defaults.minuteMin = 0;
							inst.inst.settings.minuteMin = 0;
							tp_inst._defaults.minuteMin = 0;

							inst._defaults.minuteMax = 59;
							inst.inst.settings.minuteMax = 59;
							tp_inst._defaults.minuteMax = 59;

							tp_inst._limitMinMaxDateTime( inst.inst, true );
						}
					}
				} else {

					hour_time = 0;
					if ( !tyche.orddd.is_variable_undefined( inst ) ) {
						let split = inst.formattedTime.split( ":" );
						hour_time = parseInt( split[ 0 ] );

						if ( '1' === time_format && -1 !== split[ 1 ].indexOf( 'PM' ) ) {
							hour_time = parseInt( split[ 0 ] ) + 12;
						}
					}

					inst.inst.settings.hourMin = parseInt( min_hour_set );
					tp_inst._defaults.hourMin = parseInt( min_hour_set );

					inst.inst.settings.minuteMin = 0;
					tp_inst._defaults.minuteMin = 0;
					inst.inst.settings.minuteMax = 59;
					tp_inst._defaults.minuteMax = 59;

					if ( hour_time === parseInt( min_hour_set ) ) {
						inst.inst.settings.minuteMin = parseInt( min_mins_set );
						tp_inst._defaults.minuteMin = parseInt( min_mins_set );
						inst.inst.settings.minuteMax = 59;
						tp_inst._defaults.minuteMax = 59;
					} else if ( hour_time === parseInt( max_hour_set ) ) {
						inst.inst.settings.minuteMax = parseInt( max_mins_set );
						tp_inst._defaults.minuteMax = parseInt( max_mins_set );
					}

					tp_inst._limitMinMaxDateTime( inst.inst, true );
				}

				jQuery.datepicker._updateDatepicker( inst.inst );
			}

			return all;
		},

		/**
		 * Shows the Time Slots in the admin Orders page
		 *
		 * @function show_admin_times
		 * @param {date} date - Date
		 * @param {object} inst
		 * @since 3.2
		 * @since Updated 9.28.3
		 */
		show_admin_times: function( params, date, inst ) {

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				field_name = params.orddd_field_name;
				admin_vendor_id = vendor_id;
			if ( 'undefined' !== typeof( orddd_admin_params.vendor_id ) ) {
				admin_vendor_id = orddd_admin_params.vendor_id;
			}

			jQuery( document ).trigger( 'on_select_additional_action', [ date, inst, params ] );

			let shipping_class = '',
				shipping_method_id = jQuery( "input[name=\"shipping_method_id[]\"]" ).val();

			if ( !tyche.orddd.is_variable_valid( shipping_method_id ) ) {
				shipping_method_id = '';
			}

			let shipping_method = jQuery( "select[name=\"shipping_method[" + shipping_method_id + "]\"]" ).find( ":selected" ).val();
			if ( !tyche.orddd.is_variable_valid( shipping_method ) ) {
				shipping_method = '';
			}

			let hidden_var_obj = params.orddd_hidden_vars_str,
				html_vars_obj = {};

			if ( tyche.orddd.is_variable_valid( hidden_var_obj ) ) {
				html_vars_obj = jQuery.parseJSON( hidden_var_obj || '{}' );
				if ( null === html_vars_obj ) {
					html_vars_obj = {};
				}
			}

			let time_enable = '',
				shipping_methods = [];

			jQuery.each( html_vars_obj, function( key, value ) {

				if ( tyche.orddd.is_variable_valid( value.shipping_methods ) && value.shipping_methods ) {
					shipping_methods = value.shipping_methods.split( "," );
					for ( let i = 0; i < shipping_methods.length; i++ ) {
						if ( -1 !== shipping_method.indexOf( shipping_methods[ i ] ) ) {
							shipping_method = shipping_methods[ i ];
						}
					}

					shipping_class = params.orddd_shipping_class_settings_to_load;
				} else if ( tyche.orddd.is_variable_valid( value.orddd_locations ) ) {
					shipping_methods = value.orddd_locations.split( "," );
					for ( let i = 0; i < shipping_methods.length; i++ ) {
						if ( -1 !== shipping_method.indexOf( shipping_methods[ i ] ) ) {
							shipping_method = shipping_methods[ i ];
						}
					}
				} else if ( tyche.orddd.is_variable_valid( value.product_categories ) ) {
					if ( 'string' === typeof value.product_categories ) {
						shipping_methods = value.product_categories.split( "," );
					}
					shipping_method = params.orddd_category_settings_to_load;
					shipping_class = '';
				}

				if ( tyche.orddd.is_variable_valid( shipping_method ) && -1 === shipping_method.indexOf( 'wf_fedex_woocommerce_shipping' ) && -1 !== shipping_method.indexOf( 'fedex' ) && ( shipping_method.split( ":" ).length ) < 3 ) {
					shipping_method = params.orddd_zone_id + ":" + shipping_method;
				}

				if ( ( -1 !== jQuery.inArray( shipping_method, shipping_methods ) || -1 !== jQuery.inArray( shipping_class, shipping_methods ) ) && 'on' === value.time_slots ) {
					time_enable = value.time_slots;
				}
			} );

			let monthValue = inst.selectedMonth + 1,
				dayValue = inst.selectedDay,
				yearValue = inst.selectedYear;

			if ( isNaN( monthValue ) ) {
				selected_date = new Date ( jQuery( '#' + field_name ).datepicker( 'getDate' ) );
				dayValue    = selected_date.getDay();
				monthValue    = selected_date.getMonth() + 1;
				yearValue    = selected_date.getFullYear();
			}
			let all = dayValue + "-" + monthValue + "-" + yearValue,
				admin_params = tyche.orddd.get_admin_params();

			jQuery( '#h_deliverydate_' + vendor_id ).val( all );
			jQuery( '#e_deliverydate_' + vendor_id ).val( jQuery( '#' + field_name ).val() );

			if ( 'on' === params.orddd_enable_time_slot || 'on' === tyche.orddd.get_custom_settings_params( params ).time_slot_enable_for_shipping_method ) {
				if ( !tyche.orddd.is_variable_undefined( inst.id ) ) {
					let data = {
						current_date: all,
						order_id: admin_params.orddd_order_id,
						action: "orddd_display_timeslots_admin",
						vendor_id : admin_vendor_id
					};

					jQuery( '#orddd_time_slot_' + vendor_id ).attr( "disabled", "disabled" );
					jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "style", "opacity: 0.5" );

					if ( tyche.orddd.is_variable_valid( params.orddd_admin_url ) ) {
						jQuery.post( params.orddd_admin_url + "admin-ajax.php", data, function( response ) {
							jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "style", "opacity:1" );

							if ( params.orddd_is_cart ) {
								jQuery( '#orddd_time_slot_' + vendor_id ).attr( "style", "cursor: pointer !important;max-width:300px" );
							} else {
								jQuery( '#orddd_time_slot_' + vendor_id ).attr( "style", "cursor: pointer !important" );
							}

							jQuery( '#orddd_time_slot_' + vendor_id ).removeAttr( "disabled" );

							// If there is weglot plugin is active then it will return the response with non-translatable div with id time_slot_var so we will check for that below and if it has that div then it will use its html() as response text.
							let response_text = jQuery( jQuery.parseHTML( response ) ).filter( "#time_slot_var" );
							if ( response_text.length ) {
								response = response_text.html();
							}

							tyche.orddd.orddd_load_time_slots( params, response );
						} );
					}
				}
			} else if ( "on" === params.time_setting_enable_for_shipping_method ) {
				all = tyche.orddd.orddd_set_time_slider_range( params, 'yes', date, inst );
			} else if ( "on" == params.orddd_enable_time_slider && ( tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).time_setting_enable_for_shipping_method ) || 'off' == tyche.orddd.get_custom_settings_params( params ).time_setting_enable_for_shipping_method ) ) {
				all = tyche.orddd.orddd_set_time_slider_range( params, 'no', date, inst );
			}
		},

		/**
		 * Get the timeslots for a given date through REST API.
		 * @since Updated 9.28.3
		 */
		orddd_get_time_slot_response: function( params, all, date, setting_id, common_ids ) {

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id ),
				field_name = params.orddd_field_name;

			let xhr = new XMLHttpRequest(),
				rest_url = params.orddd_rest_url + 'orddd/v1/delivery_schedule/' + setting_id + '?date=' + date;

			if ( -1 !== params.orddd_rest_url.toString().indexOf( 'index.php' ) ) {
				rest_url = params.orddd_rest_url + 'orddd/v1/delivery_schedule/' + setting_id + '&date=' + date;
			}

			if ( common_ids.length > 1 ) {
				let common_ids_str = common_ids.join( ',' );
				rest_url = params.orddd_rest_url + 'orddd/v1/delivery_schedule/?date=' + date + '&ids=' + common_ids_str;

				if ( -1 !== params.orddd_rest_url.toString().indexOf( 'index.php' ) ) {
					rest_url = params.orddd_rest_url + 'orddd/v1/delivery_schedule/&date=' + date + '&ids=' + common_ids_str;
				}
			}

			rest_url += '&vendor_id=' + vendor_id;

			xhr.open( 'GET', rest_url );

			xhr.onload = function() {
				if ( xhr.readyState === xhr.DONE ) {
					if ( 200 === xhr.status ) {
						let response = JSON.parse( xhr.responseText ),
							time_slot_str = '',
							option_selected = params.orddd_auto_populate_first_available_time_slot,
							time_slot_session = localStorage.getItem( 'orddd_time_slot_' + vendor_id );

						jQuery( '#orddd_time_slot_' + vendor_id ).attr( "disabled", "disabled" );
						jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "style", "opacity: 0.5" );

						time_slot_str = ! params.hide_select_text ? "select//" : '//';
						if ( Array.isArray( response ) ) {
							response.forEach( ( element, index ) => {
								let selected = '';

								if ( tyche.orddd.is_variable_valid( time_slot_session ) && element.time_slot === time_slot_session ) {
									selected = 'selected';
								} else if ( 0 === index && 'on' === option_selected ) {
									selected = 'selected';
								}

								if ( tyche.orddd.is_variable_valid( selected ) ) {
									time_slot_str = time_slot_str + element.time_slot + "_" + element.time_slot_i18n + "_" + element.charges + "_" + selected + "//";
								} else {
									time_slot_str = time_slot_str + element.time_slot + "_" + element.time_slot_i18n + "_" + element.charges + "//";
								}
							} );
						}

						jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "style", "opacity:1" );
						jQuery( '#orddd_time_slot_' + vendor_id ).attr( "style", "cursor: pointer !important" );

						if ( params.orddd_is_cart ) {
							jQuery( '#orddd_time_slot_' + vendor_id ).attr( "style", "cursor: pointer !important;max-width:300px" );
						}

						jQuery( '#orddd_time_slot_' + vendor_id ).removeAttr( "disabled" );
						tyche.orddd.orddd_load_time_slots( params, time_slot_str );

						if ( 'on' === option_selected || tyche.orddd.is_variable_valid( time_slot_session ) ) {
							jQuery( "body" ).trigger( "update_checkout" );

							if ( 'on' === params.orddd_delivery_date_on_cart_page && params.orddd_is_cart ) {
								jQuery( '#hidden_e_deliverydate_' + vendor_id ).val( jQuery( '#' + field_name ).val() );
								jQuery( '#hidden_h_deliverydate_' + vendor_id ).val( all );
								jQuery( '#hidden_timeslot_' + vendor_id ).val( jQuery( '#orddd_time_slot_' + vendor_id ).find( ":selected" ).val() );
								jQuery( '#hidden_shipping_method' ).val( shipping_method );
								jQuery( '#hidden_shipping_class' ).val( params.orddd_shipping_class_settings_to_load );
								jQuery( '#hidden_location_' + vendor_id ).val( jQuery( '#orddd_locations_' + vendor_id ).find( ":selected" ).val() );
								jQuery( 'body' ).trigger( "wc_update_cart" );
							}
						}
						if ( 'on' !== orddd__params[0].is_timeslot_list_view && ( orddd__params[0].is_block_cart || orddd__params[0].is_block_checkout ) ) {
							response.unshift( {
								time_slot_i18n: orddd__params[0].selectText,
								time_slot: '',
								charges:'',
							});
						}

						jQuery( document ).trigger( 'orddd_on_load_time_slots', [ response ] );
					}
				}
			};

			xhr.send();
		},

		/**
		 * Shows the Custom Time Slots
		 *
		 * @function show_times_custom
		 * @since 3.0
		 * @since Updated 9.28.3
		 */
		show_times_custom: function( params, date, inst ) {
			let vendor_id = tyche.orddd.get_vendor_id( params ),
				field_name = params.orddd_field_name,
				hourValue = jQuery( ".ui_tpicker_time" ).html();

			jQuery( "#orddd_time_settings_selected_" + vendor_id ).val( hourValue );
			jQuery( document ).trigger( 'on_select_additional_action', [ date, inst, params ] );

			if ( 'yes' === params.orddd_disable_delivery_fields && !tyche.orddd.is_admin_user() ) {
				jQuery( '#' + field_name ).datepicker( "option", "disabled", true );
			}

			let shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );

			if ( ( tyche.orddd.is_variable_valid( shipping_method ) && -1 !== shipping_method.indexOf( 'usps' ) && shipping_method.split( ":" ).length < 3 ) ||
				( tyche.orddd.is_variable_valid( shipping_method ) && -1 === shipping_method.indexOf( 'wf_fedex_woocommerce_shipping' ) && -1 !== shipping_method.indexOf( 'fedex' ) && ( shipping_method.split( ":" ).length ) < 3 ) ||
				( tyche.orddd.is_variable_valid( shipping_method ) && -1 === shipping_method.indexOf( 'wf_fedex_woocommerce_shipping' ) && -1 !== shipping_method.indexOf( 'fedex' ) && ( shipping_method.split( ":" ).length ) < 3 )
			) {
				shipping_method = params.orddd_zone_id + ":" + shipping_method;
			}

			// TODO: Below code can be removed as the Pickup Locations addon is no longer available now.
			let pickup_location = '';
			if ( 'function' === typeof orddd_lpp_method_func ) {
				pickup_location = orddd_lpp_method_func( shipping_method );
			}

			let monthValue, dayValue, yearValue,
				all = jQuery( '#h_deliverydate_' + vendor_id ).val();

			if ( 'yes' !== params.is_dropdown_field && !tyche.orddd.is_variable_undefined( inst.selectedMonth ) ) {
				monthValue = inst.selectedMonth + 1;
				dayValue = inst.selectedDay;
				yearValue = inst.selectedYear;
				all = dayValue + "-" + monthValue + "-" + yearValue;
			}

			let date_YMD = yearValue + "-" + monthValue + "-" + dayValue,
				setting_id = 0,
				orddd_unique_custom_settings = params.orddd_unique_custom_settings,
				orddd_applied_custom_settings = tyche.orddd.orddd_get_applied_custom_settings( vendor_id ),
				setting_ids = orddd_applied_custom_settings.setting_ids,
				settings_based_on = orddd_applied_custom_settings.settings_based_on,
				common_ids = [];
			if ( 'yes' === params.is_dropdown_field && date ) {
					date_dmy = date.split("-");
					date_YMD = date_dmy[2] + "-" + date_dmy[1] + "-" + date_dmy[0];
			}

			if ( jQuery.inArray( settings_based_on, [ 'category_shipping', 'categories', 'product_shipping', 'product' ] ) !== -1 && setting_ids.length > 1 ) {
				common_ids = setting_ids;
			}

			if ( tyche.orddd.is_variable_valid( orddd_unique_custom_settings ) && 'global_settings' !== orddd_unique_custom_settings ) {
				let split_str = orddd_unique_custom_settings.split( '_' );
				setting_id = split_str[ 2 ];
			}

			jQuery( '#h_deliverydate_' + vendor_id ).val( all );
			jQuery( '#e_deliverydate_' + vendor_id ).val( jQuery( '#' + field_name ).val() );

			if ( "on" === tyche.orddd.get_custom_settings_params( params ).time_slot_enable_for_shipping_method ) {
				if ( 'yes' === params.is_dropdown_field || !tyche.orddd.is_variable_undefined( inst.id ) ) {
					tyche.orddd.orddd_get_time_slot_response( params, all, date_YMD, setting_id, common_ids );
				}
			} else if ( "on" === tyche.orddd.get_custom_settings_params( params ).time_setting_enable_for_shipping_method ) {
				all = tyche.orddd.orddd_set_time_slider_range( params, 'yes', date, inst );
			} else if ( "on" === params.orddd_enable_time_slot && tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).time_slot_enable_for_shipping_method ) ) {
				if ( 'yes' === params.is_dropdown_field || ! tyche.orddd.is_variable_undefined( inst.id ) ) {
					tyche.orddd.orddd_get_time_slot_response( params, all, date_YMD, '0', common_ids );
				}
			} else if ( "on" === params.orddd_enable_time_slider && ( tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).time_setting_enable_for_shipping_method ) ) ) {
				all = tyche.orddd.orddd_set_time_slider_range( params, 'no', date, inst );
			} else {
				jQuery( "body" ).trigger( "update_checkout" );

				if ( 'on' === params.orddd_delivery_date_on_cart_page && params.orddd_is_cart ) {
					jQuery( '#hidden_e_deliverydate_' + vendor_id ).val( jQuery( '#' + field_name ).val() );
					jQuery( '#hidden_h_deliverydate_' + vendor_id ).val( all );
					jQuery( '#hidden_timeslot_' + vendor_id ).val( jQuery( '#orddd_time_slot_' + vendor_id ).find( ":selected" ).val() );
					jQuery( '#hidden_shipping_method' ).val( shipping_method );
					jQuery( '#hidden_shipping_class' ).val( params.orddd_shipping_class_settings_to_load );
					jQuery( '#hidden_location_' + vendor_id ).val( jQuery( '#orddd_locations_' + vendor_id ).find( ":selected" ).val() );
					jQuery( 'body' ).trigger( "wc_update_cart" );
				}
			}

			// Below code sets the selected date & time slot in localStorage when the field is enabled
			// for Cart page. It is stored in localStorage upto 2 hours from current time
			localStorage.setItem( 'orddd_deliverydate_session_' + vendor_id, jQuery( '#' + field_name ).val() );
			if ( 'yes' === params.is_dropdown_field ) {
				e_deliverydate_session = jQuery( '#e_deliverydate_' + vendor_id + ' option[value="' + all + '"]' ).text();
				localStorage.setItem( 'orddd_deliverydate_session_' + vendor_id, e_deliverydate_session );
			}
			localStorage.setItem( 'h_deliverydate_session_' + vendor_id, all );
			
			if ( 'yes' !== params.is_dropdown_field ) {
				jQuery( '#' + field_name ).trigger( "change" );
			}
			
			if ( null === localStorage.getItem( 'orddd_time_slot_' + vendor_id ) ) {
				localStorage.setItem( 'orddd_time_slot_' + vendor_id, jQuery( '#orddd_time_slot_' + vendor_id ).find( ":selected" ).val() );
			}

			let current_date = tyche.orddd.orddd_get_current_day( params ),
				ordd_next_date = new Date();

			if ( tyche.orddd.is_variable_valid( current_date ) ) {
				let split_current_date = current_date.split( '-' );
				ordd_next_date = new Date( split_current_date[ 2 ], ( split_current_date[ 1 ] - 1 ), split_current_date[ 0 ], params.orddd_current_hour, params.orddd_current_minute );
			}

			ordd_next_date.setHours( ordd_next_date.getHours() + 2 );
			localStorage.setItem( 'orddd_storage_next_time_' + vendor_id, ordd_next_date.getTime() );

			if ( '' != date && true == params.orddd_is_inline && true == params.orddd_is_onload ) {
				jQuery( "#orddd_datepicker_0" ).fadeOut();
				jQuery( '#e_deliverydate_' + vendor_id ).click( function() {
					jQuery( '#orddd_datepicker_' + vendor_id ).fadeIn();
				});
			}
		},

		/**
		 * Shows the Global Time Slots
		 *
		 * @function show_times
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		show_times: function( params, date, inst ) {

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				field_name = params.orddd_field_name,
				hourValue = jQuery( ".ui_tpicker_time" ).html();

			jQuery( "#orddd_time_settings_selected_" + vendor_id ).val( hourValue );
			jQuery( document ).trigger( 'on_select_additional_action', [ date, inst, params ] );

			let monthValue = inst.selectedMonth + 1,
				dayValue = inst.selectedDay,
				yearValue = inst.selectedYear,
				all = dayValue + "-" + monthValue + "-" + yearValue,
				date_YMD = yearValue + "-" + monthValue + "-" + dayValue;

			jQuery( '#h_deliverydate_' + vendor_id ).val( all );
			jQuery( '#e_deliverydate_' + vendor_id ).val( jQuery( '#' + field_name ).val() );

			let min_date = params.orddd_min_date_set;

			if ( "on" === params.orddd_enable_time_slot ) {
				if (  'yes' === params.is_dropdown_field || ! tyche.orddd.is_variable_undefined( inst.id ) ) {
					tyche.orddd.orddd_get_time_slot_response( params, all, date_YMD, '0', [] );
				}
			} else if ( "on" === params.orddd_enable_time_slider ) {
				all = tyche.orddd.orddd_set_time_slider_range( params, 'no', date, inst );
			} else {
				jQuery( '#hidden_e_deliverydate_' + vendor_id ).val( jQuery( '#' + field_name ).val() );
				jQuery( '#hidden_h_deliverydate_' + vendor_id ).val( all );
				jQuery( '#hidden_timeslot_' + vendor_id ).val( jQuery( '#orddd_time_slot_' + vendor_id ).val() );
				jQuery( "#hidden_location_" + vendor_id ).val( jQuery( "#orddd_locations_" + vendor_id ).find( ":selected" ).val() );
				jQuery( "body" ).trigger( "update_checkout" );

				if ( 'on' === params.orddd_delivery_date_on_cart_page && params.orddd_is_cart ) {
					jQuery( "body" ).trigger( "wc_update_cart" );
				}
			}

			localStorage.setItem( 'orddd_deliverydate_session_' + vendor_id, jQuery( '#' + field_name ).val() );
			localStorage.setItem( 'h_deliverydate_session_' + vendor_id, all );

			if ( 'yes' !== params.is_dropdown_field ) {
				jQuery( '#' + field_name ).trigger( "change" );
			}

			if ( localStorage.getItem( 'orddd_time_slot_' + vendor_id ) == null ) {
				localStorage.setItem( 'orddd_time_slot_' + vendor_id, jQuery( '#orddd_time_slot_' + vendor_id ).find( ":selected" ).val() );
			}

			let current_date = tyche.orddd.orddd_get_current_day( params ),
				ordd_next_date = new Date();

			if ( tyche.orddd.is_variable_valid( current_date ) ) {
				let split_current_date = current_date.split( '-' );
				ordd_next_date = new Date( split_current_date[ 2 ], ( split_current_date[ 1 ] - 1 ), split_current_date[ 0 ], params.orddd_current_hour, params.orddd_current_minute );
			}

			ordd_next_date.setHours( ordd_next_date.getHours() + 2 );
			localStorage.setItem( 'orddd_storage_next_time_' + vendor_id, ordd_next_date.getTime() );
		},

		/**
		 * Options for JQuery Datepicker
		 *
		 * @function get_datepicker_options
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		get_datepicker_options: function( params ) {
			let option_str = {},
				avd_obj = {},
				//vendor_id = tyche.orddd.get_vendor_id( params ),
				field_name = params.orddd_field_name;
			
			option_str[ 'beforeShowDay' ] = function( date ) {
				return tyche.orddd.chd( params, date );
			}

			option_str[ 'firstDay' ] = parseInt( params.orddd_start_of_week );

			if ( 0 === jQuery( '#' + field_name ).length ) {

				if ( "on" === params.orddd_same_day_delivery || "on" === params.orddd_next_day_delivery ) {
					avd_obj = tyche.orddd.maxdt( params );
				} else {
					avd_obj = tyche.orddd.avd( params );
				}

				option_str[ 'minDate' ] = avd_obj.minDate;
				option_str[ 'maxDate' ] = avd_obj.maxDate;
			} else {
				let show = params.orddd_show_datepicker;
				if ( 'datepicker' === show ) {
					option_str[ "showButtonPanel" ] = true;
					option_str[ "closeText" ] = params.clearText;
				}

				let is_inline = params.orddd_is_inline;

				option_str[ 'onClose' ] = function( dateStr, inst ) {
					tyche.orddd.orddd_on_close( params, dateStr, inst );
				}

				if ( tyche.orddd.is_admin_user() ) {
					option_str[ 'onSelect' ] = function( date, inst ) {
						tyche.orddd.show_admin_times( params, date, inst );
					}
				} else {
					if ( "on" === params.orddd_enable_shipping_based_delivery ) {
						option_str[ 'onSelect' ] = function( date, inst ) {
							tyche.orddd.show_times_custom( params, date, inst );
						}
					} else {
						option_str[ 'onSelect' ] = function( date, inst ) {
							tyche.orddd.show_times( params, date, inst );
						}
					}
				}

				let options = params.orddd_option_str,
					before_df_arr = options.split( '&' );

				jQuery.each( before_df_arr, function( key, value ) {
					if ( tyche.orddd.is_variable_valid( value ) ) {
						let split_value = value.split( ":" );
						option_str[ split_value[ 0 ] ] = split_value[ 1 ].trim().replace( /'/g, '' );

						if ( 2 !== split_value.length ) {
							let str = split_value[ 1 ] + ":" + split_value[ 2 ];
							option_str[ split_value[ 0 ] ] = str.trim().replace( /'/g, '' );
						} else if ( 'hourMax' === split_value[ 0 ] || 'minuteMax' === split_value[ 0 ] || 'hourMin' === split_value[ 0 ] || 'stepMinute' === split_value[ 0 ] ) {
							option_str[ split_value[ 0 ] ] = parseInt( split_value[ 1 ].trim() );
						} else if ( 'minuteMin' === split_value[ 0 ] ) {
							return;
						} else if ( 'beforeShow' === split_value[ 0 ] ) {
							if ( "on" === params.orddd_same_day_delivery || "on" === params.orddd_next_day_delivery ) {
								if ( '1' === is_inline || true === is_inline ) {
									let avd_obj = tyche.orddd.maxdt( params );
									option_str[ split_value[ 0 ] ] = avd_obj;
									option_str[ 'minDate' ] = avd_obj.minDate;
									option_str[ 'maxDate' ] = avd_obj.maxDate;
									option_str[ 'numberOfMonths' ] = avd_obj.numberOfMonths;
								} else {
									option_str[ split_value[ 0 ] ] = function( date, inst ) {
										return tyche.orddd.maxdt( params, date, inst );
									};
								}
							} else {
								if ( '1' === is_inline || true === is_inline ) {
									let avd_obj = tyche.orddd.avd( params );
									option_str[ split_value[ 0 ] ] = avd_obj;
									option_str[ 'minDate' ] = avd_obj.minDate;
									option_str[ 'maxDate' ] = avd_obj.maxDate;
									option_str[ 'numberOfMonths' ] = avd_obj.numberOfMonths;
								} else {
									option_str[ split_value[ 0 ] ] = function( date, inst ) {
										return tyche.orddd.avd( params, date, inst );
									};
								}
							}
						}
					}
				} );
			}

			return option_str;
		},

		/**
		 * Intialize Datepicker Fields.
		 */
		init_datepicker_fields: function() {

			tyche.orddd.fn( function( vendor_id, params ) {

				if ( 'yes' === params.is_dropdown_field ) {
					return;
				}

				let option_str = tyche.orddd.get_datepicker_options( params ),
					show = params.orddd_show_datepicker,
					field_name = params.orddd_field_name ;

				if ( show === 'datetimepicker' ) {
					jQuery( '#' + field_name ).datetimepicker( option_str ).focus( function( event ) {
						jQuery( this ).trigger( "blur" );
						jQuery.datepicker.afterShow( event );
					} );
				} else {
					jQuery( '#' + field_name ).datepicker( option_str ).focus( function( event ) {
						jQuery( this ).trigger( "blur" );
						jQuery.datepicker.afterShow( event );
					} );
				}

				tyche.orddd.adjust_datepicker_size( field_name );

				if ( 'on' === params.is_timeslot_list_view ) {
					jQuery( '#orddd_time_slot_' + vendor_id ).hide();
					tyche.orddd.orddd_load_time_slots_list( params );
				}

				jQuery( '#' + field_name ).prop( "disabled", false );

				if ( 'on' === params.enable_order_type ) {
					let shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );
					let order_type_session = localStorage.getItem( 'orddd_order_type' );
					if ( null !== order_type_session ) {
						jQuery(`input[name="orddd_order_type"][value="${order_type_session}"]`).prop( 'checked', true );
						tyche.orddd.sync_shipping_with_order_type( order_type_session );
						if ( 'yes' === params.order_type_hide_shipping_fields ) {
							tyche.orddd.hide_shipping_address_fields( order_type_session, params );
						}
					} else {
						tyche.orddd.sync_order_type_with_shipping( shipping_method, params );
					}					
				}

			} );
		},

		/**
		 * Removes all multiple instances and keep the last element - which is likely the most recent.
		 * @param {string} $class_name Class name of element.
		 * @since 9.28.3
		 */
		remove_multiple_instances: function( $class_name ) {

			let field = jQuery( $class_name );
			let field_length = field.length;

			if ( field_length > 1 ) {
				field.each( function( index ) {
					if ( ++index !== field_length ) {
						jQuery( this ).remove();
					}
				} )
			}
		},

		/**
		 * Extends a jQuery function and performs other actions when the function is called. For instance, when the remove() or hide() function is called on the time slot HTML element, the td row is also hidden.
		 * @param {string} fn jQuery function to be extended.
		 */
		extend_jquery_fn: function( fn ) {

			let jquery_hide = jQuery.fn[ fn ];

			jQuery.fn[ fn ] = function() {

				let func = jquery_hide.apply( this, arguments );
				let id = ( 'undefined' !== typeof this.get( 0 ) && 'undefined' !== typeof this.get( 0 ).id ) ? this.get( 0 ).id : '';

				// Skip if delivery fields are not set to be placed on the order table.
				let general_params = tyche.orddd.get_general_params();
				let field_placement_on_checkout = general_params.field_placement_on_checkout;

				if ( 'before_shipping_order_table' !== field_placement_on_checkout && 'after_shipping_order_table' !== field_placement_on_checkout ) {
					return func;
				}

				// Skip if id is not in this format: orddd_time_slot_field_{vendor_id}.

				if ( -1 === id.indexOf( 'orddd_time_slot_field' ) ) {
					return func;
				}

				let tr_element = jQuery( '#' + id ).parent().parent();

				// td fields must exist signifying table format else we stop.
				if ( 0 === tr_element.find( 'td' ).length ) {
					return func;
				}

				if ( 'empty' === fn || 'hide' === fn ) {
					tr_element.hide();
				} else if ( 'show' === fn || 'append' === fn ) {

					let html = this.html();

					if ( '' !== html ) {
						let elem = jQuery( html );

						// Move label text to td component.
						if ( 'undefined' !== typeof elem.get( 0 ).localName && 'undefined' !== elem.get( 0 ) && 'label' === elem.get( 0 ).localName ) {
							let text = 'undefined' !== typeof elem.get( 0 ).innerText ? elem.get( 0 ).innerText : '';

							if ( '' !== text ) {
								jQuery( '#' + id ).parent().prev().html( text );
								jQuery( '#' + id ).parent().find( 'label' ).remove();
							}
						}
					}

					tr_element.show();
				}

				return func;
			}
		},

		/**
		 * Validate the time slot field if mandatory.
		 */
		validate_time_slot: function( e, params ) {
			let vendor_id = tyche.orddd.get_vendor_id( params ),
				parent = jQuery( '#orddd_time_slot' + vendor_id ).closest( '.form-row' ),
				validated = true;

			if ( 'validate' === e.type || 'change' === e.type ) {
				if ( jQuery( '#orddd_time_slot' + vendor_id ).val() == 'select' && 'checked' == params.orddd_timeslot_field_mandatory ) {
					jQuery( parent ).removeClass( 'woocommerce-validated' ).addClass( 'woocommerce-invalid woocommerce-invalid-required-field' );
					validated = false;
				}
			}

			if ( validated ) {
				jQuery( parent ).removeClass( 'woocommerce-invalid woocommerce-invalid-required-field' ).addClass( 'woocommerce-validated' );
			}
		},

		/**
		 * Update the local storage on change of time slot
		 */
		select_time_slot: function( params ) {

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				field_name = params.orddd_field_name;

			jQuery( '#hidden_e_deliverydate_' + vendor_id ).val( jQuery( '#' + field_name ).val() );
			jQuery( '#hidden_h_deliverydate_' + vendor_id ).val( jQuery( '#h_deliverydate_' + vendor_id ).val() );
			jQuery( '#hidden_timeslot_' + vendor_id ).val( jQuery( '#orddd_time_slot_' + vendor_id ).find( ":selected" ).val() );

			let shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );

			jQuery( "#hidden_shipping_method" ).val( shipping_method );
			jQuery( "#hidden_shipping_class" ).val( params.orddd_shipping_class_settings_to_load );
			jQuery( "#hidden_location_" + vendor_id ).val( jQuery( "#orddd_locations_" + vendor_id ).find( ":selected" ).val() );

			let selected_val = jQuery( '#orddd_time_slot_' + vendor_id ).val();
			jQuery( '#orddd_time_slot_' + vendor_id ).find( 'option[value="' + selected_val + '"]' ).prop( 'selected', true );

			if ( !tyche.orddd.is_admin_user() ) {
				localStorage.setItem( 'orddd_deliverydate_session_' + vendor_id, jQuery( '#' + field_name ).val() );
				localStorage.setItem( 'h_deliverydate_session_' + vendor_id, jQuery( '#h_deliverydate_' + vendor_id ).val() );
				localStorage.setItem( 'orddd_time_slot_' + vendor_id, selected_val );
			}

			let current_date = tyche.orddd.orddd_get_current_day( params );
			let split_current_date = current_date.split( '-' );
			let ordd_next_date = new Date( split_current_date[ 2 ], ( split_current_date[ 1 ] - 1 ), split_current_date[ 0 ], params.orddd_current_hour, params.orddd_current_minute );

			ordd_next_date.setHours( ordd_next_date.getHours() + 2 );
			localStorage.setItem( 'orddd_storage_next_time_' + vendor_id, ordd_next_date.getTime() );

			jQuery( "body" ).trigger( "update_checkout" );

			if ( 'on' === tyche.orddd.get_general_params().orddd_delivery_date_on_cart_page && params.orddd_is_cart ) {
				jQuery( "body" ).trigger( "wc_update_cart" );
			}

			jQuery( "body" ).trigger( "change_orddd_time_slot", [ jQuery( '#orddd_time_slot_' + vendor_id ) ] );
		},

		/**
		 * Checks if a variable is undefined.
		 * @since Updated 9.28.3
		 */
		is_variable_undefined: function( variable ) {
			return 'undefined' === typeof( variable );
		},

		/**
		 * Checks if a variable is valid - it must not be empty or undefined.
		 * @since Updated 9.28.3
		 */
		is_variable_valid: function( variable ) {

			if ( Array.isArray( variable ) && 2 === variable.length ) {
				// For cases where we have checks for variable like: index[i].
				// Here, variable[0] is index and variabe[1] is i.

				let data = variable[ 0 ], // must be an array.
					index = variable[ 1 ];

				return ( '' !== data && !tyche.orddd.is_variable_undefined( data ) && null !== data &&
					'' !== index && !tyche.orddd.is_variable_undefined( index ) && null !== index &&
					Array.isArray( data ) && !tyche.orddd.is_variable_undefined( data[ index ] ) && null !== data[ index ] && '' !== data[ index ]
				);
			}

			return '' !== variable && !tyche.orddd.is_variable_undefined( variable ) && null !== variable;
		},

		/**
		 * Checks if the provided date is valid.
		 * @returns String
		 * @since Updated 9.28.3
		 */
		is_date_valid: function( date ) {

			// If the date object is invalid it will return 'NaN' on getTime() and NaN is never equal to itself.
			return date.getTime() === date.getTime();
		},

		/**
		 * Gets setting from either custom setting or general setting.
		 * @returns String
		 * @since Updated 9.28.3
		 */
		orddd_get_setting: function( params, setting ) {
			let orddd_unique_settings = params.orddd_unique_custom_settings;
			return 'global_settings' !== orddd_unique_settings && '' !== orddd_unique_settings ? tyche.orddd.get_custom_settings_params( params )[ setting ] : params[ setting ];
		},

		/**
		 * Check if the delivery is enabled for default or custom schedule
		 * @param {*} params 
		 * @returns 
		 */
		orddd_is_delivery_enabled: function( params ) {
			let orddd_unique_settings = params.orddd_unique_custom_settings;
			let checked = '';
			if ( 'global_settings' !== orddd_unique_settings && '' !== orddd_unique_settings ) {
				checked = tyche.orddd.get_custom_settings_params( params )[ 'orddd_enable_shipping_delivery_date' ];
			} else {
				checked = params[ 'enable_delivery_date' ];
			}
			let is_enabled = 'on' === checked ? true : false;
			return is_enabled;
		},

		/**
		 * Check if date field is mandatory or not.
		 * @param {*} params 
		 * @returns bool
		 */
		orddd_is_date_mandatory: function( params ) {
			let orddd_unique_settings = params.orddd_unique_custom_settings;
			let checked = '';
			if ( 'global_settings' !== orddd_unique_settings && '' !== orddd_unique_settings ) {
				checked = tyche.orddd.get_custom_settings_params( params )[ 'date_mandatory_for_shipping_method' ];
			} else {
				checked = params[ 'orddd_date_field_mandatory' ];
			}

			let is_mandatory = 'checked' === checked ? true : false;
			return is_mandatory;
		},

		/**
		 * Check if time slot field is mandatory.
		 * @param {*} params 
		 * @returns bool
		 */
		orddd_is_time_mandatory: function( params ) {
			let orddd_unique_settings = params.orddd_unique_custom_settings;
			let checked = '';
			if ( 'global_settings' !== orddd_unique_settings && '' !== orddd_unique_settings ) {
				checked = tyche.orddd.get_custom_settings_params( params )[ 'time_slot_mandatory_for_shipping_method' ];
			} else {
				checked = params[ 'orddd_timeslot_field_mandatory' ];
			}

			let is_mandatory = 'checked' === checked ? true : false;
			return is_mandatory;
		},

		orddd_date_label: function( params ) {
			let orddd_unique_settings = params.orddd_unique_custom_settings;
			let label = '';
			if ( 'global_settings' !== orddd_unique_settings && '' !== orddd_unique_settings ) {
				label = tyche.orddd.get_custom_settings_params( params )[ 'orddd_date_field_label' ];
			} else {
				label = params[ 'orddd_field_label' ];
			}
			return label;
		},

		orddd_date_field_note_text: function( params ) {
			let orddd_unique_settings = params.orddd_unique_custom_settings;
			let label = '';
			if ( 'global_settings' !== orddd_unique_settings && '' !== orddd_unique_settings ) {
				label = tyche.orddd.get_custom_settings_params( params )[ 'orddd_field_note_text' ];
				console.log(tyche.orddd.get_custom_settings_params( params ));
			} else {
				label = params[ 'orddd_field_note_text' ];
			}
			return label;
		},

		orddd_time_label: function( params ) {
			let orddd_unique_settings = params.orddd_unique_custom_settings;
			let label = '';
			if ( 'global_settings' !== orddd_unique_settings && '' !== orddd_unique_settings ) {
				label = tyche.orddd.get_custom_settings_params( params )[ 'orddd_time_field_label' ];
			} else {
				label = params[ 'orddd_timeslot_field_label' ];
			}

			return label;
		},

		/**
		 * Check if calendar or text block is enabled.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_checkout_options: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_delivery_checkout_options' );
		},

		/**
		 * Get the first available date based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_min_date: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_minimumOrderDays' );
		},

		/**
		 * Get the holidays based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_holidays: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_delivery_date_holidays' );
		},

		/**
		 * Get the blocked days based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_lockout_days: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_lockout_days' );
		},

		/**
		 * Check if the specific dates are enabled based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_specific_dates_enabled: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_specific_delivery_dates' );
		},

		/**
		 * Check if all weekdays are disabled based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_is_all_weekdays_disabled: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_is_all_weekdays_disabled' );
		},

		/**
		 * Check if common days are disabled based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_common_days_disabled: function( params ) {
			return typeof( tyche.orddd.orddd_get_setting( params, 'orddd_common_days_disabled' ) )  !=='undefined'  ? tyche.orddd.orddd_get_setting( params, 'orddd_common_days_disabled' ) : 'no';
		},

		/**
		 * Get the specific dates based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_specific_dates: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_delivery_dates' );
		},

		/**
		 * Get the days to be disabled when same day/next day cutoff is enabled.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_disabled_days: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_disabled_days_str' );
		},

		/**
		 * Get the current date set based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_current_date_set: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_current_date_set' );
		},

		/**
		 * Get the current date based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_current_day: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_current_day' );
		},

		/**
		 * Get the next day's date based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 */
		orddd_get_next_day: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_next_day' );
		},

		/**
		 * Get the min hour for first date based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_min_hour: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_min_hour' );
		},

		/**
		 * Get the min minute for first date based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_min_minute: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_min_minute' );
		},

		/**
		 * Get the max hour for time slider based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_max_hour_set: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_max_hour_set' );
		},

		/**
		 * Get the max minute for time slider based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_max_mins_set: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_max_mins_set' );
		},

		/**
		 * Get the min hour for time slider based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_min_hour_set: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_min_hour_set' );
		},

		/**
		 * Get the min minute for time slider based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_min_mins_set: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_min_mins_set' );
		},

		/**
		 * Calculates the Minimum date to be set in the calendar where holiday, lockout,
		 * specific dates, Minimum Delivery time etc., is considered.
		 *
		 * @function minimum_date_to_set
		 * @param {object} delay_days - Delay Day
		 * @returns {object} delay_days - Delay Days
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		minimum_date_to_set: function( params, delay_days ) {

			let holidays_str = tyche.orddd.orddd_get_holidays( params ),
				disabledDays = JSON.parse( "[" + holidays_str + "]" ),
				holidays = [];

			for ( let i = 0; i < disabledDays.length; i++ ) {
				if ( tyche.orddd.is_variable_valid( [ disabledDays, i ] ) ) {
					let holidays_array = disabledDays[ i ].split( ":" );
					holidays[ i ] = holidays_array[ 1 ];
				}
			}

			let lockout_days = tyche.orddd.orddd_get_lockout_days( params ),
				bookedDays = JSON.parse( "[" + lockout_days + "]" ),
				current_date = tyche.orddd.orddd_get_current_day( params ),
				current_day = new Date();

			if ( tyche.orddd.is_variable_valid( current_date ) ) {
				let split_current_date = current_date.split( "-" );
				current_day = new Date( split_current_date[ 1 ] + "/" + split_current_date[ 0 ] + "/" + split_current_date[ 2 ] );
			}

			let delay_time = delay_days.getTime(),
				delivery_day_3 = '',
				specific_dates_sorted_array = new Array(),
				specific_dates_enabled = tyche.orddd.orddd_specific_dates_enabled( params ),
				deliveryDates = [];

			let is_all_past_dates = 'No',
				is_all_holidays = 'No',
				is_all_booked_days = 'No';

			let past_dates = [],
				highest_delivery_date = [],
				specific_days_in_holidays = 0,
				specific_days_in_booked_days = 0,
				orddd_all_weekdays_disabled = tyche.orddd.orddd_is_all_weekdays_disabled( params ),
				all_common_days_disabled = tyche.orddd.orddd_common_days_disabled( params );

			if ( 'on' === specific_dates_enabled ) {

				let specific_dates = tyche.orddd.orddd_get_specific_dates( params );

				if ( tyche.orddd.is_variable_valid( specific_dates ) ) {
					deliveryDates = JSON.parse( '[' + specific_dates + ']' );

					for ( let sort = 0; sort < deliveryDates.length; sort++ ) {
						if ( tyche.orddd.is_variable_valid( [ deliveryDates, sort ] ) ) {
							let split_delivery_date_1 = deliveryDates[ sort ].split( "-" );
							let delivery_day_1 = new Date( split_delivery_date_1[ 0 ] + "/" + split_delivery_date_1[ 1 ] + "/" + split_delivery_date_1[ 2 ] );
							specific_dates_sorted_array[ sort ] = delivery_day_1.getTime();
						}
					}

					highest_delivery_date = specific_dates_sorted_array[ specific_dates_sorted_array.length - 1 ];

					specific_dates_sorted_array.sort( tyche.orddd.sortSpecificDates );

					for ( let i = 0; i < specific_dates_sorted_array.length; i++ ) {
						if ( specific_dates_sorted_array[ i ] >= current_day.getTime() ) {
							delivery_day_3 = specific_dates_sorted_array[ i ];
							break;
						}
					}

					for ( let j = 0; j < deliveryDates.length; j++ ) {
						if ( tyche.orddd.is_variable_valid( [ deliveryDates, j ] ) ) {

							let split_delivery_date = deliveryDates[ j ].split( "-" );
							let delivery_date = new Date( split_delivery_date[ 0 ] + "/" + split_delivery_date[ 1 ] + "/" + split_delivery_date[ 2 ] );

							if ( delivery_date.getTime() >= current_day.getTime() ) {
								past_dates[ j ] = deliveryDates[ j ];
							}

							if ( ( jQuery.inArray( deliveryDates[ j ], holidays ) >= 0 ) || ( -1 === jQuery.inArray( deliveryDates[ j ], holidays ) && -1 === jQuery.inArray( deliveryDates[ j ], past_dates ) ) ) {
								specific_days_in_holidays++;
							}

							if ( ( jQuery.inArray( deliveryDates[ j ], bookedDays ) >= 0 ) || ( -1 === jQuery.inArray( deliveryDates[ j ], bookedDays ) && -1 === jQuery.inArray( deliveryDates[ j ], past_dates ) ) ) {
								specific_days_in_booked_days++;
							}
						}
					}

					if ( 0 === past_dates.length ) {
						is_all_past_dates = 'Yes';
					}

					if ( specific_days_in_holidays === deliveryDates.length ) {
						is_all_holidays = 'Yes';
					}

					if ( specific_days_in_booked_days === deliveryDates.length ) {
						is_all_booked_days = 'Yes';
					}
				} else {
					is_all_past_dates = 'Yes';
				}
			}

			let j;
			if ( 'on' === params.orddd_enable_shipping_days ) {
				let delay_weekday = delay_days.getDay(),
					delay_date_to_check = tyche.orddd.orddd_get_min_date( params ),
					delay_days_to_check = new Date();

				if ( tyche.orddd.is_variable_valid( delay_date_to_check ) ) {
					let split_date_to_check = delay_date_to_check.split( "-" );
					delay_days_to_check = new Date( split_date_to_check[ 1 ] + "/" + split_date_to_check[ 0 ] + "/" + split_date_to_check[ 2 ] );
				}

				let delay_time_to_check = delay_days_to_check.getTime(),
					delay_weekday_to_check = delay_days_to_check.getDay();

				for ( j = delay_weekday_to_check; delay_time_to_check <= delay_time; j++ ) {

					if ( j < 0 ) {
						break;
					}

					let day = "orddd_shipping_day_" + delay_weekday_to_check,
						day_check = params[ day ];

					if ( ! tyche.orddd.is_variable_valid( day_check ) ) {

						let increment_delay_day = 'no';

						if ( "on" === specific_dates_enabled ) {
							if (
								( 'yes' === is_all_past_dates.toLowerCase() || 'yes' === is_all_holidays.toLowerCase() || 'yes' === is_all_booked_days.toLowerCase() ) &&
								( 'yes' === orddd_all_weekdays_disabled.toLowerCase() || 'yes' === all_common_days_disabled.toLowerCase() )
							) {
								delay_days = '';
								break;
							} else if (
								( 'yes' === is_all_past_dates.toLowerCase() || 'yes' == is_all_holidays.toLowerCase() || 'yes' == is_all_booked_days.toLowerCase() ) &&
								'no' === orddd_all_weekdays_disabled.toLowerCase()
							) {
								increment_delay_day = 'yes';
							} else {
								let m = delay_days.getMonth(),
									d = delay_days.getDate(),
									y = delay_days.getFullYear();

								if ( -1 === jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, deliveryDates ) && delay_days.getTime() < highest_delivery_date && 'yes' === orddd_all_weekdays_disabled.toLowerCase() ) {
									increment_delay_day = 'yes';
								} else if ( tyche.orddd.is_variable_valid( delivery_day_3 ) && tyche.orddd.is_variable_valid( delay_days ) ) {
									if ( delivery_day_3 !== delay_days.getTime() && delay_days.getTime() < delivery_day_3 ) {
										delay_days.setDate( delay_days.getDate() + 1 );
										delay_time = delay_days.getTime();
										delay_weekday = delay_days.getDay();
									} else {
										if ( 'yes' !== params.orddd_disable_for_holidays ) {
											if (
												-1 !== jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, holidays ) ||
												-1 !== jQuery.inArray( ( m + 1 ) + "-" + d, holidays ) ||
												-1 !== jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, bookedDays )
											) {
												delay_days.setDate( delay_days.getDate() + 1 );
												delay_time = delay_days.getTime();
												delay_weekday = delay_days.getDay();
											} else {
												if ( 'yes' === orddd_all_weekdays_disabled.toLowerCase() && delay_days.getTime() > highest_delivery_date ) {
													delay_days = '';
												}

												break;
											}
										} else {
											if ( 'yes' === orddd_all_weekdays_disabled.toLowerCase() && delay_days.getTime() > highest_delivery_date ) {
												delay_days = '';
											}

											break;
										}
									}
								} else {
									if ( 'yes' === orddd_all_weekdays_disabled.toLowerCase() && delay_days.getTime() > highest_delivery_date ) {
										delay_days = '';
									}

									break;
								}
							}
						} else {
							increment_delay_day = 'yes';
						}

						if ( 'yes' === increment_delay_day ) {
							delay_days.setDate( delay_days.getDate() + 1 );
							delay_time = delay_days.getTime();
							delay_days_to_check.setDate( delay_days_to_check.getDate() + 1 );
							delay_time_to_check = delay_days_to_check.getTime();
							delay_weekday_to_check = delay_days_to_check.getDay();
						}

					} else {

						if ( delay_days_to_check <= delay_days ) {
							let m = delay_days_to_check.getMonth(),
								d = delay_days_to_check.getDate(),
								y = delay_days_to_check.getFullYear();

							if ( 'yes' !== params.orddd_disable_for_holidays && ( -1 !== jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, holidays ) || -1 !== jQuery.inArray( ( m + 1 ) + "-" + d, holidays ) || -1 !== jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, bookedDays ) ) ) {
								delay_days.setDate( delay_days.getDate() + 1 );
								delay_time = delay_days.getTime();
							}

							delay_days_to_check.setDate( delay_days_to_check.getDate() + 1 );
							delay_time_to_check = delay_days_to_check.getTime();
							delay_weekday_to_check = delay_days_to_check.getDay();
						}
					}
				}
			}

			if ( tyche.orddd.is_variable_valid( delay_days ) ) {

				let dm = delay_days.getMonth(),
					dd = delay_days.getDate(),
					dy = delay_days.getFullYear();

				if ( -1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, holidays ) || -1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd, holidays ) ) {
					delay_days.setDate( delay_days.getDate() + 1 );
					delay_time = delay_days.getTime();
				}

				if ( -1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, bookedDays ) ) {
					delay_days.setDate( delay_days.getDate() + 1 );
					delay_time = delay_days.getTime();
				}
			}

			let common_delivery_days = [];
			if ( tyche.orddd.is_variable_valid( params.orddd_common_delivery_days_for_product_category ) ) {
				let common_delivery_days_str = params.orddd_common_delivery_days_for_product_category;
				common_delivery_days = jQuery.parseJSON( common_delivery_days_str || '{}' );
			}

			let specific_dates = [];
			if ( tyche.orddd.is_variable_valid( params.orddd_common_delivery_dates_for_product_category ) ) {
				specific_dates = JSON.parse( '[' + params.orddd_common_delivery_dates_for_product_category + ']' );
			}

			let disabled_common_days = [];
			if ( tyche.orddd.is_variable_valid( params.orddd_common_holidays_for_product_category ) ) {
				disabled_common_days = JSON.parse( '[' + params.orddd_common_holidays_for_product_category + ']' );
			}

			for ( let i = 0;; i++ ) {
				if ( tyche.orddd.is_variable_valid( delay_days ) ) {

					let dm = delay_days.getMonth(),
						dd = delay_days.getDate(),
						dy = delay_days.getFullYear();

					let delay_weekday = delay_days.getDay(),
						day = 'orddd_weekday_' + delay_weekday,
						day_check = tyche.orddd.orddd_day_check( params, day );

					if ( -1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, holidays ) || -1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd, holidays ) || ( -1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, bookedDays ) ) ) {
						delay_days.setDate( delay_days.getDate() + 1 );
						delay_time = delay_days.getTime();
					} else if ( 'yes' === params.orddd_is_days_common &&
						( ( specific_dates.length > 0 &&
								-1 === jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, specific_dates ) &&
								'yes' !== is_all_past_dates.toLowerCase() ) ||
							0 === specific_dates.length
						) &&
						( true === jQuery.isEmptyObject( common_delivery_days ) ||
							( false === jQuery.isEmptyObject( common_delivery_days ) &&
								!common_delivery_days.hasOwnProperty( "orddd_weekday_" + delay_weekday )
							)
						)
					) {
						delay_days.setDate( delay_days.getDate() + 1 );
					} else if ( 'yes' === params.orddd_categories_settings_common && 'no' === params.orddd_is_days_common ) {
						delay_days = '';
					} else if ( 'yes' === orddd_all_weekdays_disabled.toLowerCase() &&
						delay_days.getTime() < highest_delivery_date &&
						-1 === jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, deliveryDates ) ) {
						delay_days.setDate( delay_days.getDate() + 1 );
					} else if (
						( 'yes' == is_all_past_dates.toLowerCase() ||
							'yes' == is_all_holidays.toLowerCase() ||
							'yes' == is_all_booked_days.toLowerCase() ) &&
						'yes' == orddd_all_weekdays_disabled.toLowerCase() ) {
						delay_days = '';
						break;
					} else if (
						( 'checked' !== day_check && -1 === jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, deliveryDates ) ) ) {
							if ( 'yes' === orddd_all_weekdays_disabled.toLowerCase() ) {
								return '';
							} else {
								delay_days.setDate( delay_days.getDate() + 1 );
								delay_time = delay_days.getTime();
							}
					} else {
						break;
					}
				} else {
					break;
				}
			}

			if ( "1" === params.dates_from_current_week ) {
				let today = new Date(),
					weekday = today.getDay();

				let last_day_of_week = new Date( tyche.orddd.ad( today, 7 - weekday ) );

				if ( delay_days > last_day_of_week ) {
					delay_days = '';
				}
			}

			return delay_days;
		},

		/**
		 * Set the min date for same day/next day cutoff
		 * @since Updated 9.28.3
		 */
		orddd_set_min_date: function( params, delay_days ) {
			if ( tyche.orddd.is_variable_valid( delay_days ) ) {
				let vendor_id = tyche.orddd.get_vendor_id( params ),
					orddd_min_date_set = delay_days.getDate() + "-" + ( delay_days.getMonth() + 1 ) + "-" + delay_days.getFullYear();
				tyche.orddd.update_orddd_params( vendor_id, 'orddd_min_date_set', orddd_min_date_set );
			}
		},

		/**
		 * Get the weekdays to be disabled when same day/next day cutoff is enabled.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_disabled_weekdays: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_disabled_weekdays_str' );
		},

		/**
		 * Check if the same day off is reached.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_same_day_cutoff_reached: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'is_sameday_cutoff_reached' );
		},

		/**
		 * Check if the next day off is reached.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_next_day_cutoff_reached: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'is_nextday_cutoff_reached' );
		},

		/**
		 * Check if the weekday is enabled based on the global or custom settings.
		 * @returns String
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_day_check: function( params, day ) {
			let settings = tyche.orddd.orddd_get_setting( params, day );
			if ( '' === settings && tyche.orddd.is_variable_valid( params.orddd_common_delivery_days_for_product_category ) ) {
				let common_delivery_days_str = params.orddd_common_delivery_days_for_product_category;
				common_delivery_days = jQuery.parseJSON( common_delivery_days_str || '{}' );
				if ( common_delivery_days.hasOwnProperty( day ) ) {
					return 'checked';
				}
			}
			return settings;
		},

		/**
		 * Get partially booked dates based on the global or custom settings.
		 * @returns String
		 * @since 9.28.3
		 */
		orddd_partially_booked_dates: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_partially_booked_dates' );
		},

		/**
		 * Get available deliveries based on the global or custom settings.
		 * @returns String
		 * @since 9.28.3
		 */
		orddd_available_deliveries: function( params ) {
			return tyche.orddd.orddd_get_setting( params, 'orddd_available_deliveries' );
		},

		/**
		 * Get the number of dates based on the global or custom settings.
		 * @returns int
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_number_of_dates: function( params ) {
			return parseInt( tyche.orddd.orddd_get_setting( params, 'orddd_number_of_dates' ) );
		},

		/**
		 * Sorts the Specific dates
		 *
		 * @function sortSpecificDates
		 * @param {array} value_1 - Date
		 * @param {array} value_2 - Date
		 * @returns {array} returns the sorted array.
		 * @since 4.6
		 * @since Updated 9.28.3
		 */
		sortSpecificDates: function( value_1, value_2 ) {
			return value_1 - value_2;
		},

		/**
		 * Calculates the date to be set in the calendar after the checking the Same day and Next day cut-off time.
		 *
		 * @function same_day_next_day_to_set
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		same_day_next_day_to_set: function( params, current_day ) {

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				orddd_disabled_days_str = tyche.orddd.orddd_get_disabled_days( params ),
				orddd_disabled_weekdays_str = tyche.orddd.orddd_get_disabled_weekdays( params ),
				holidays_str = tyche.orddd.orddd_get_holidays( params ),
				lockout_days = tyche.orddd.orddd_get_lockout_days( params ),
				startDaysDisabled = JSON.parse( "[" + orddd_disabled_days_str + "]" ),
				startWeekDaysDisabled = JSON.parse( "[" + orddd_disabled_weekdays_str + "]" ),
				disabledDays = JSON.parse( "[" + holidays_str + "]" ),
				bookedDays = JSON.parse( "[" + lockout_days + "]" ),
				holidays = [];

			for ( let i = 0; i < disabledDays.length; i++ ) {
				if ( tyche.orddd.is_variable_valid( [ disabledDays, i ] ) ) {
					let holidays_array = disabledDays[ i ].split( ":" );
					holidays[ i ] = holidays_array[ 1 ];
				}
			}

			let delivery_day_3 = '',
				specific_dates_sorted_array = new Array(),
				specific_dates_enabled = tyche.orddd.orddd_specific_dates_enabled( params ),
				orddd_all_weekdays_disabled = tyche.orddd.orddd_is_all_weekdays_disabled( params ),
				all_common_days_disabled = tyche.orddd.orddd_common_days_disabled( params ),
				is_all_past_dates = 'No',
				is_all_holidays = 'No',
				is_all_booked_days = 'No',
				is_sameday_cutoff_reached = tyche.orddd.orddd_same_day_cutoff_reached( params ),
				is_nextday_cutoff_reached = tyche.orddd.orddd_next_day_cutoff_reached( params ),
				specific_dates = tyche.orddd.orddd_get_specific_dates( params ),
				highest_delivery_date = 0,
				deliveryDates = [];

			if ( 'on' === specific_dates_enabled ) {

				if ( tyche.orddd.is_variable_valid( specific_dates ) ) {
					deliveryDates = JSON.parse( '[' + specific_dates + ']' );

					for ( let sort = 0; sort < deliveryDates.length; sort++ ) {
						if ( tyche.orddd.is_variable_valid( [ deliveryDates, sort ] ) ) {
							let split_delivery_date_1 = deliveryDates[ sort ].split( "-" );
							let delivery_day_1 = new Date( split_delivery_date_1[ 0 ] + "/" + split_delivery_date_1[ 1 ] + "/" + split_delivery_date_1[ 2 ] );
							specific_dates_sorted_array[ sort ] = delivery_day_1.getTime();
						}
					}

					specific_dates_sorted_array.sort( tyche.orddd.sortSpecificDates );
					for ( let i = 0; i < specific_dates_sorted_array.length; i++ ) {
						if ( specific_dates_sorted_array[ i ] >= current_day.getTime() ) {
							delivery_day_3 = specific_dates_sorted_array[ i ];
							break;
						}
					}

					highest_delivery_date = specific_dates_sorted_array[ specific_dates_sorted_array.length - 1 ];
					let past_dates = [];

					for ( let j = 0; j < deliveryDates.length; j++ ) {
						if ( tyche.orddd.is_variable_valid( [ deliveryDates, j ] ) ) {
							let split_delivery_date = deliveryDates[ j ].split( "-" );
							let delivery_date = new Date( split_delivery_date[ 0 ] + "/" + split_delivery_date[ 1 ] + "/" + split_delivery_date[ 2 ] );

							if ( delivery_date.getTime() >= current_day.getTime() ) {
								past_dates[ j ] = deliveryDates[ j ];
							}
						}
					}

					if ( 0 === past_dates.length ) {
						is_all_past_dates = 'Yes';
					}

				} else {
					is_all_past_dates = 'Yes';
				}
			}

			if ( tyche.orddd.is_variable_valid( current_day ) ) {

				let current_weekday = current_day.getDay(),
					k;

				if ( 'on' === params.orddd_next_day_delivery &&
					tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) &&
					( 'yes' === is_sameday_cutoff_reached || tyche.orddd.is_variable_undefined( is_sameday_cutoff_reached ) )
				) {
					for ( let k = current_weekday; k <= 6; ) {
						if ( 'yes' === is_nextday_cutoff_reached ) {
							if ( tyche.orddd.is_variable_valid( params.orddd_after_cutoff_weekday ) ) {
								let weekday = "orddd_weekday_" + current_day.getDay(),
									after_weekday = params.orddd_after_cutoff_weekday;

								if ( weekday !== after_weekday ) {
									current_day.setDate( current_day.getDate() + 1 );
									k = current_day.getDay();
								} else {
									break;
								}
							} else {
								break;
							}
						} else {
							if ( tyche.orddd.is_variable_valid( params.orddd_before_cutoff_weekday ) ) {
								let weekday = "orddd_weekday_" + current_day.getDay(),
									before_weekday = params.orddd_before_cutoff_weekday;

								if ( weekday !== before_weekday ) {
									current_day.setDate( current_day.getDate() + 1 );
									k = current_day.getDay();
								} else {
									break;
								}
							} else {
								break;
							}
						}
					}
				} else if ( 'on' === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery &&
					( 'yes' === is_sameday_cutoff_reached || tyche.orddd.is_variable_undefined( is_sameday_cutoff_reached ) || '' === is_sameday_cutoff_reached )
				) {
					for ( k = current_weekday; k <= 6; ) {
						if ( 'yes' === is_nextday_cutoff_reached ) {
							if ( tyche.orddd.is_variable_valid( tyche.orddd.get_custom_settings_params( params ).orddd_after_cutoff_weekday ) ) {
								let weekday = "orddd_weekday_" + current_day.getDay(),
									after_weekday = tyche.orddd.get_custom_settings_params( params ).orddd_after_cutoff_weekday;

								if ( weekday !== after_weekday ) {
									current_day.setDate( current_day.getDate() + 1 );
									k = current_day.getDay();
								} else {
									break;
								}
							} else {
								break;
							}
						} else {
							if ( tyche.orddd.is_variable_valid( tyche.orddd.get_custom_settings_params( params ).orddd_before_cutoff_weekday ) ) {
								let weekday = "orddd_weekday_" + current_day.getDay(),
									before_weekday = params[ 'custom_settings' ].orddd_before_cutoff_weekday;

								if ( weekday !== before_weekday ) {
									current_day.setDate( current_day.getDate() + 1 );
									k = current_day.getDay();
								} else {
									break;
								}
							} else {
								break;
							}
						}
					}
				}
			}

			let current_weekday = current_day.getDay(),
				j;

			for ( j = current_weekday; j <= 6; ) {
				let m = current_day.getMonth(),
					d = current_day.getDate(),
					y = current_day.getFullYear();

				if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, startDaysDisabled ) ||
					-1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, startWeekDaysDisabled )
				) {
					current_day.setDate( current_day.getDate() + 1 );
					j = current_day.getDay();
				} else if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, bookedDays ) ) {
					current_day.setDate( current_day.getDate() + 1 );
					j = current_day.getDay();
				} else if ( -1 !== jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, holidays ) || -1 !== jQuery.inArray( ( m + 1 ) + "-" + d, holidays ) ) {
					current_day.setDate( current_day.getDate() + 1 );
					j = current_day.getDay();
				} else {
					let shipping_day_check = '';
					if ( 'on' === params.orddd_enable_shipping_days ) {
						let shipping_day = 'orddd_weekday_' + j;
						shipping_day_check = params[ shipping_day ];

						if ( tyche.orddd.is_variable_valid( shipping_day_check ) ) {
							shipping_day_check = '';
						}

						if ( tyche.orddd.is_variable_valid( shipping_day_check ) ) {
							if ( "on" === specific_dates_enabled ) {
								if ( 'yes' !== is_all_past_dates.toLowerCase() || ( 'yes' === is_all_past_dates.toLowerCase() && 'no' === orddd_all_weekdays_disabled.toLowerCase() ) ) {
									if ( -1 === jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, deliveryDates ) && current_day.getTime() < highest_delivery_date ) {
										current_day.setDate( current_day.getDate() + 1 );
										j = current_day.getDay();
									} else if ( tyche.orddd.is_variable_valid( delivery_day_3 ) ) {
										if ( delivery_day_3 !== current_day.getTime() && current_day.getTime() < delivery_day_3 ) {
											current_day.setDate( current_day.getDate() + 1 );
											j = current_day.getDay();
										} else {
											break;
										}
									} else {
										break;
									}
								} else {
									current_day.setDate( current_day.getDate() + 1 );
									j = current_day.getDay();
									break;
								}
							} else {
								current_day.setDate( current_day.getDate() + 1 );
								j = current_day.getDay();
							}
						} else {
							break;
						}
					} else {
						let day = "orddd_weekday_" + j,
							day_check = tyche.orddd.orddd_day_check( params, day );

						if ( ! tyche.orddd.is_variable_valid( day_check ) ) {
							let increment_delay_day = 'no';

							if ( "on" === specific_dates_enabled ) {
								if ( 'yes' == is_all_past_dates.toLowerCase() && ( 'yes' === orddd_all_weekdays_disabled.toLowerCase() || 'yes' === all_common_days_disabled.toLowerCase() ) ) {
									current_day = '';
									break;
								} else if ( 'yes' == is_all_past_dates.toLowerCase() && 'no' === orddd_all_weekdays_disabled.toLowerCase() ) {
									increment_delay_day = 'yes';
								} else {
									if ( -1 === jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, deliveryDates ) && current_day.getTime() < highest_delivery_date ) {
										increment_delay_day = 'yes';
									} else if ( tyche.orddd.is_variable_valid( delivery_day_3 ) ) {
										if ( delivery_day_3 !== current_day.getTime() && current_day.getTime() < delivery_day_3 && current_day.getTime() < highest_delivery_date ) {
											increment_delay_day = 'yes';
										} else {
											if ( 'yes' == orddd_all_weekdays_disabled.toLowerCase() && current_day.getTime() > highest_delivery_date ) {
												current_day = '';
												break;
											} else if ( ( tyche.orddd.is_variable_valid( day_check ) && -1 === jQuery.inArray( ( m + 1 ) + "-" + d + "-" + y, deliveryDates ) ) ) {
												increment_delay_day = 'yes';
											} else {
												break;
											}
										}
									} else {
										break;
									}
								}
							} else if ( 'yes' !== orddd_all_weekdays_disabled.toLowerCase() ) {
								increment_delay_day = 'yes';
							} else {
								break;
							}

							if ( 'yes' === increment_delay_day.toLowerCase() ) {
								current_day.setDate( current_day.getDate() + 1 );
								j = current_day.getDay();
							}
						} else {
							break;
						}
					}
				}
			}

			let common_delivery_days = [];
			if ( tyche.orddd.is_variable_valid( params.orddd_common_delivery_days_for_product_category ) ) {
				let common_delivery_days_str = params.orddd_common_delivery_days_for_product_category;
				common_delivery_days = jQuery.parseJSON( common_delivery_days_str || '{}' );
			}

			specific_dates = [];
			if ( tyche.orddd.is_variable_valid( params.orddd_common_delivery_dates_for_product_category ) ) {
				specific_dates = JSON.parse( '[' + params.orddd_common_delivery_dates_for_product_category + ']' );
			}

			let disabled_common_days = [];
			if ( tyche.orddd.is_variable_valid( params.orddd_common_holidays_for_product_category ) ) {
				disabled_common_days = JSON.parse( '[' + params.orddd_common_holidays_for_product_category + ']' );
			}

			for ( let i = 0;; i++ ) {
				if ( tyche.orddd.is_variable_valid( current_day ) ) {
					let dm = current_day.getMonth(),
						dd = current_day.getDate(),
						dy = current_day.getFullYear(),
						delay_weekday = current_day.getDay(),
						day = 'orddd_weekday_' + delay_weekday,
						day_check = tyche.orddd.orddd_day_check( params, day ),
						delay_time = current_day.getTime();

					if ( -1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, holidays ) ||
						-1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd, holidays ) ||
						( -1 !== jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, bookedDays ) )
					) {
						current_day.setDate( current_day.getDate() + 1 );
						delay_time = current_day.getTime();
					} else if ( 'yes' === params.orddd_is_days_common &&
						( ( specific_dates.length > 0 &&
								-1 === jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, specific_dates ) &&
								'yes' !== is_all_past_dates.toLowerCase() ) ||
							0 === specific_dates.length
						) &&
						( true === jQuery.isEmptyObject( common_delivery_days ) ||
							( false === jQuery.isEmptyObject( common_delivery_days ) &&
								!common_delivery_days.hasOwnProperty( "orddd_weekday_" + delay_weekday )
							)
						)
					) {
						current_day.setDate( current_day.getDate() + 1 );
						//jQuery( "#orddd_is_days_common" ).val('no');

						tyche.orddd.update_orddd_params( vendor_id, 'orddd_is_days_common', 'no' );
					} else if ( 'yes' === params.orddd_categories_settings_common && 'no' === params.orddd_is_days_common ) {
						current_day = '';
						break;
					} else if ( 'yes' === orddd_all_weekdays_disabled &&
						current_day.getTime() < highest_delivery_date &&
						-1 === jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, deliveryDates ) ) {
						current_day.setDate( current_day.getDate() + 1 );
					} else if (
						( 'yes' == is_all_past_dates.toLowerCase() ||
							'yes' == is_all_holidays.toLowerCase() ||
							'yes' == is_all_booked_days.toLowerCase()
						) && 'yes' == orddd_all_weekdays_disabled.toLowerCase()
					) {
						current_day = '';
						break;
					} else if ( ( '' === day_check && -1 === jQuery.inArray( ( dm + 1 ) + "-" + dd + "-" + dy, deliveryDates ) ) ) {
						current_day.setDate( current_day.getDate() + 1 );
						delay_time = current_day.getTime();
					} else {
						break;
					}
				} else {
					break;
				}
			}

			if ( "1" === params.dates_from_current_week ) {
				let today = new Date();
				let weekday = today.getDay();
				let last_day_of_week = new Date( tyche.orddd.ad( today, 7 - weekday ) );

				if ( current_day > last_day_of_week ) {
					current_day = '';
				}
			}

			return current_day;
		},

		/**
		 * Get the first available delivery date
		 *
		 * @since Updated 9.28.3
		 */
		orddd_get_first_available_date: function( params, delay_date, delay_days ) {

			let current_date = tyche.orddd.orddd_get_current_day( params ),
				current_day = new Date();

			if ( tyche.orddd.is_variable_valid( current_date ) ) {
				let split_current_date = current_date.split( "-" );
				current_day = new Date( split_current_date[ 1 ] + "/" + split_current_date[ 0 ] + "/" + split_current_date[ 2 ] );
			}

			if ( "undefined" !== typeof tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery && "undefined" !== typeof tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery ) {
				if ( "on" !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery &&
					"on" !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) {
					if ( tyche.orddd.is_variable_valid( delay_date ) ) {
						delay_days = tyche.orddd.minimum_date_to_set( params, delay_days );
						tyche.orddd.orddd_set_min_date( params, delay_days );
					}
				} else if ( "on" !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery &&
					"on" === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) {
					if ( delay_days.getTime() == current_day.getTime() ) {
						delay_days.setDate( delay_days.getDate() + 1 );
					}

					delay_days = tyche.orddd.same_day_next_day_to_set( params, delay_days );
					tyche.orddd.orddd_set_min_date( params, delay_days );

				} else if ( "on" === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery &&
					"on" !== tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) {
					delay_days = tyche.orddd.same_day_next_day_to_set( params, delay_days );
					tyche.orddd.orddd_set_min_date( params, delay_days );
				} else if ( "on" == tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery &&
					"on" == tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_next_day_delivery ) {
					delay_days = tyche.orddd.same_day_next_day_to_set( params, delay_days );
					tyche.orddd.orddd_set_min_date( params, delay_days );
				}
			} else if ( 'on' !== params.orddd_same_day_delivery && 'on' !== params.orddd_next_day_delivery ) {
				if ( tyche.orddd.is_variable_valid( delay_date ) ) {
					delay_days = tyche.orddd.minimum_date_to_set( params, delay_days );
					tyche.orddd.orddd_set_min_date( params, delay_days );
				}
			} else if ( 'on' !== params.orddd_same_day_delivery && 'on' == params.orddd_next_day_delivery ) {
				if ( delay_days.getTime() == current_day.getTime() ) {
					delay_days.setDate( delay_days.getDate() + 1 );
				}
				delay_days = tyche.orddd.same_day_next_day_to_set( params, delay_days );
				tyche.orddd.orddd_set_min_date( params, delay_days );
			} else if ( 'on' === params.orddd_same_day_delivery && 'on' !== params.orddd_next_day_delivery ) {
				delay_days = tyche.orddd.same_day_next_day_to_set( params, delay_days );
				tyche.orddd.orddd_set_min_date( params, delay_days );
			} else if ( 'on' === params.orddd_same_day_delivery && 'on' === params.orddd_next_day_delivery ) {
				delay_days = tyche.orddd.same_day_next_day_to_set( params, delay_days );
				tyche.orddd.orddd_set_min_date( params, delay_days );
			}

			if ( 'yes' !== tyche.orddd.orddd_is_all_weekdays_disabled( params ) && 'on' === params.orddd_enable_shipping_days && '' !== delay_days ) {
				let specific_dates_enabled = tyche.orddd.orddd_specific_dates_enabled( params ),
				specific_dates = tyche.orddd.orddd_get_specific_dates( params );
				let deliveryDates = JSON.parse( '[' + specific_dates + ']' );

				let m = delay_days.getMonth(),
				d = delay_days.getDate(),
				y = delay_days.getFullYear();

				for ( let i = 0; i < 7; i++ ) {
					let day = 'orddd_weekday_' + delay_days.getDay();
					let weekday_enabled = tyche.orddd.orddd_day_check( params, day );

					if ( !weekday_enabled && -1 === jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, deliveryDates ) ) {
						delay_days.setDate( delay_days.getDate() + 1 );
					}
				}
			}
			return delay_days;
		},

		/**
		 * This function disables the date in the calendar for disabled weekdays and for which lockout is reached.
		 *
		 * @function dwd
		 * @param {object} date - date to be checked
		 * @returns Returns true or false based on date available or not
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		dwd: function( params, date ) {
			let lockout_calculation = 'yes';

			if ( 'on' === params.orddd_subscriptions_settings && !tyche.orddd.is_variable_undefined( params.orddd_if_renewal_subscription ) && 'yes' === params.orddd_if_renewal_subscription ) {
				lockout_calculation = 'no';
			}

			let orddd_unique_settings = params.orddd_unique_custom_settings,
				orddd_disabled_days_str = tyche.orddd.orddd_get_disabled_days( params ),
				orddd_disabled_weekdays_str = tyche.orddd.orddd_get_disabled_weekdays( params ),
				orddd_lockout_days = tyche.orddd.orddd_get_lockout_days( params ),
				orddd_delivery_date_holidays = tyche.orddd.orddd_get_holidays( params ),
				lockoutDays = JSON.parse( '[' + orddd_lockout_days + ']' ),
				holidayDays = JSON.parse( '[' + orddd_delivery_date_holidays + ']' ),
				holidays = [];

			for ( let i = 0; i < holidayDays.length; i++ ) {
				if ( holidayDays[ i ] != '' && typeof( holidayDays[ i ] ) != 'undefined' ) {
					let holidays_array = holidayDays[ i ].split( ":" );
					holidays[ i ] = holidays_array[ 1 ];
				}
			}

			let m = date.getMonth(),
				d = date.getDate(),
				y = date.getFullYear(),
				startDaysDisabled = JSON.parse( "[" + orddd_disabled_days_str + "]" ),
				startWeekDaysDisabled = JSON.parse( "[" + orddd_disabled_weekdays_str + "]" ),
				orddd_weekdays = [];

			if ( 'on' === params.orddd_enable_shipping_based_delivery ) {
				let hidden_var_obj = params.orddd_hidden_vars_str,
					html_vars_obj = jQuery.parseJSON( hidden_var_obj || '{}' );

				if ( null === html_vars_obj ) {
					html_vars_obj = {};
				}

				jQuery.each( html_vars_obj, function( key, value ) {
					orddd_weekdays = JSON.parse( "[" + value.hidden_vars + "]" );
				} );
			}

			if ( 'on' !== params.orddd_enable_shipping_based_delivery ) {
				orddd_weekdays = JSON.parse( "[" + params.orddd_load_delivery_date_var + "]" );
			}

			for ( let i = 0; i < startDaysDisabled.length; i++ ) {
				if ( jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, startDaysDisabled ) != -1 ) {
					let disabled_date = new Date( ( m + 1 ) + '-' + d + '-' + y ),
						disabled_day = disabled_date.getDay();

					if ( !tyche.orddd.is_variable_undefined( orddd_weekdays[ 0 ] ) &&
						!tyche.orddd.is_variable_undefined( orddd_weekdays[ 0 ][ "orddd_weekday_" + disabled_day ] ) &&
						'checked' !== orddd_weekdays[ 0 ][ "orddd_weekday_" + disabled_day ] &&
						date.getDay() == disabled_day
					) {
						return [ false, "disabled_weekdays", '' ];
					} else {
						return [ false, "cut_off_time_over", params.cutOffTimeText ];
					}
				}
			}

			for ( let i = 0; i < startWeekDaysDisabled.length; i++ ) {
				if ( jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, startWeekDaysDisabled ) != -1 ) {
					let disabled_date = new Date( ( m + 1 ) + '-' + d + '-' + y ),
						disabled_day = disabled_date.getDay(),
						lastItem = startWeekDaysDisabled.pop();

					if (
						( !tyche.orddd.is_variable_undefined( orddd_weekdays[ 0 ] ) &&
							!tyche.orddd.is_variable_undefined( orddd_weekdays[ 0 ][ "orddd_weekday_" + disabled_day ] ) &&
							'checked' !== orddd_weekdays[ 0 ][ "orddd_weekday_" + disabled_day ] &&
							date.getDay() === disabled_day
						) || -1 === jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, holidays )
					) {
						return [ false, "disabled_weekdays", '' ];
					}

					if ( ( m + 1 ) + '-' + d + '-' + y === lastItem ) {
						return [ false, "cut_off_time_over", params.cutOffTimeText ];
					} else {
						return [ false, "disabled_weekdays", '' ];
					}
				}
			}

			if ( 'yes' === lockout_calculation ) {
				for ( let i = 0; i < lockoutDays.length; i++ ) {
					if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, lockoutDays ) ) {
						return [ false, "booked_dates", params.bookedText ];
					}
				}
			}

			if ( !tyche.orddd.is_variable_undefined( params.orddd_lockout_distances ) ) {
				let booked_distances = JSON.parse( '[' + params.orddd_lockout_distances + ']' );

				for ( let i = 0; i < booked_distances.length; i++ ) {
					if ( -1 !== jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, booked_distances ) ) {
						return [ false, "booked_dates", params.bookedText ];
					}
				}
			}

			let weekdays = [];
			weekdays[ 'monday' ] = 1;
			weekdays[ 'tuesday' ] = 2;
			weekdays[ 'wednesday' ] = 3;
			weekdays[ 'thursday' ] = 4;
			weekdays[ 'friday' ] = 5;
			weekdays[ 'saturday' ] = 6;
			weekdays[ 'sunday' ] = 0;

			let day = 'orddd_weekday_' + date.getDay(),
				weekday_enabled = tyche.orddd.orddd_day_check( params, day ),
				specific_dates_enabled = tyche.orddd.orddd_specific_dates_enabled( params ),
				specific_dates = tyche.orddd.orddd_get_specific_dates( params );

			if ( tyche.orddd.is_admin_user() ) {
				weekday_enabled = 'checked';
			}
			if ( 'checked' === weekday_enabled ) {
				let add_tooltip_for_weekday = params.add_tooltip_for_weekday,
					is_tooltip_set = 'no';

				if ( tyche.orddd.is_variable_valid( add_tooltip_for_weekday ) ) {
					let weekday_tooltip_arr = add_tooltip_for_weekday.split( ";" );

					for ( let i = 0; i < weekday_tooltip_arr.length; i++ ) {
						let tooltip_arr = weekday_tooltip_arr[ i ].split( '=>' ),
							weekday = tooltip_arr[ 0 ],
							weekday_tooltip = tooltip_arr[ 1 ];

						if ( !tyche.orddd.is_variable_undefined( weekdays[ weekday ] ) && date.getDay() === weekdays[ weekday ] ) {
							return [ true, '', weekday_tooltip ];
						} else {
							is_tooltip_set = 'no';
						}
					}
				}
				if ( 'no' == is_tooltip_set ) {
					return [ true ];
				}
			} else if ( "on" === specific_dates_enabled && '' !== specific_dates ) {
				let deliveryDates = JSON.parse( '[' + specific_dates + ']' ),
					dt = new Date(),
					today = dt.getMonth() + '-' + dt.getDate() + '-' + dt.getFullYear();

				for ( let i = 0; i < deliveryDates.length; i++ ) {
					if ( jQuery.inArray( ( m + 1 ) + '-' + d + '-' + y, deliveryDates ) != -1 ) {
						return [ true ];
					}
				}
			}
			return [ false ];
		},

		/**
		 * Updates the date field based on session.
		 *
		 * orddd_set_date_dropdown_from_session() and orddd_set_date_from_session() have been merged to orddd_set_date_from_session( is_dropdown ).
		 * @since Updated 9.28.3
		 */
		orddd_set_date_from_session: function( params, is_dropdown = false ) {

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				e_deliverydate_session = localStorage.getItem( 'orddd_deliverydate_session_' + vendor_id ),
				h_deliverydate_session = localStorage.getItem( 'h_deliverydate_session_' + vendor_id ),
				field_name = params.orddd_field_name;

			if ( jQuery( '#' + field_name ).length === 0 ) {
				return;
			}

			let is_valid_e_deliverydate_session = false;
			if ( tyche.orddd.is_variable_valid( e_deliverydate_session ) ) {
				is_valid_e_deliverydate_session = true;
			}
			if ( ! is_valid_e_deliverydate_session ) {
				if ( is_dropdown ) {
					e_deliverydate_session = jQuery( '#e_deliverydate_' + vendor_id + ' option[value="' + jQuery( '#h_deliverydate_' + vendor_id ).val() + '"]' ).text();
					localStorage.setItem( 'orddd_deliverydate_session_' + vendor_id, e_deliverydate_session );
				} else {
					e_deliverydate_session = jQuery( '#' + field_name ).val();
					is_valid_e_deliverydate_session = tyche.orddd.is_variable_valid( e_deliverydate_session );
					localStorage.setItem( 'orddd_deliverydate_session_' + vendor_id, e_deliverydate_session );
				}
			}

			let is_valid_h_deliverydate_session = false;
			if ( tyche.orddd.is_variable_valid( h_deliverydate_session ) ) {
				is_valid_h_deliverydate_session = true;
			}
			if ( ! is_valid_h_deliverydate_session ) {
				localStorage.setItem( 'h_deliverydate_session_' + vendor_id, jQuery( '#h_deliverydate_' + vendor_id ).val() );
				h_deliverydate_session = jQuery( '#h_deliverydate_' + vendor_id ).val();
				is_valid_h_deliverydate_session = tyche.orddd.is_variable_valid( h_deliverydate_session );
			}

			if ( is_valid_e_deliverydate_session && is_valid_h_deliverydate_session ) {

				let default_date_arr = h_deliverydate_session.split( '-' );
				let default_date = new Date( default_date_arr[ 1 ] + '/' + default_date_arr[ 0 ] + '/' + default_date_arr[ 2 ] );
				let enabled = tyche.orddd.dwd( params, default_date );
				let delay_date = tyche.orddd.orddd_get_min_date( params );

				let delay_days = new Date();
				if ( tyche.orddd.is_variable_valid( delay_date ) ) {
					let split_date = delay_date.split( "-" );
					delay_days = new Date( split_date[ 1 ] + "/" + split_date[ 0 ] + "/" + split_date[ 2 ] );
				}

				let date_to_set = tyche.orddd.orddd_get_first_available_date( params, delay_date, delay_days );
				let session_date = '';

				if ( undefined !== date_to_set && '' !== date_to_set ) {
					session_date = date_to_set.getDate() + "-" + ( date_to_set.getMonth() + 1 ) + "-" + date_to_set.getFullYear();
				}

				if ( delay_days < default_date && enabled[ 0 ] === true ) {
					date_to_set = default_date;
				} else {
					h_deliverydate_session = session_date;
					localStorage.setItem( 'h_deliverydate_session_' + vendor_id, h_deliverydate_session );
				}

				jQuery( '#h_deliverydate_' + vendor_id ).val( h_deliverydate_session );

				if ( is_dropdown ) {
					jQuery( '#e_deliverydate_' + vendor_id ).val( h_deliverydate_session );
					if ( 'global_settings' === params.orddd_unique_custom_settings ) {
						jQuery( '#e_deliverydate_' + vendor_id ).trigger('change');
					}
				} else {
					jQuery( '#' + field_name ).datepicker( "setDate", date_to_set );

					let show = params.orddd_show_datepicker;
					if ( 'datetimepicker' === show ) {
						let time = e_deliverydate_session.split( ' ' );
						let time_value = time[ time.length - 1 ];
						if ( time_value.indexOf( ':' ) !== -1 ) {
							// Set the Hours & minutes to be prepopulated in the time slider
							let time_arr = time_value.split( ":" );
							date_to_set.setHours( time_arr[ 0 ], time_arr[ 1 ] );
							params = tyche.orddd.update_orddd_params( vendor_id, 'orddd_time_settings_selected', time_value );
							jQuery( '#orddd_time_settings_selected_' + vendor_id ).val( time_value );
						}

						jQuery( '#' + field_name ).datetimepicker( "setDate", date_to_set );
					}

					setTimeout( function() {
						let inst = '';
						
						if ( jQuery( '#' + field_name ).length > 0 ) {
							inst = jQuery.datepicker._getInst( jQuery( '#' + field_name )[ 0 ] );
						}

						if ( tyche.orddd.is_variable_valid( inst ) ) {
							// Trigger the onSelect when a date is auto-populated.
							jQuery.datepicker._get( inst, 'onSelect' ).apply( inst.input[ 0 ], [ jQuery( '#' + field_name ).datepicker( 'getDate' ), inst ] );
						}

						// Fix #5095. Trigger change event for the date that may have been set from local storage.
						if ( '' !== jQuery( '#' + field_name ).val() ) {
							jQuery( '#e_deliverydate_' + vendor_id ).trigger( 'change' );
						}
						let hourValue = jQuery( ".ui_tpicker_time" ).html();
						jQuery( "#orddd_time_settings_selected_" + vendor_id ).val( hourValue );
					}, 5000 );
				}

			}
		},

		/**
		 * Auto populates the first available delivery date on the Delivery Date field
		 *
		 * @function orddd_autofil_date_time
		 * @since 4.6
		 * @since Updated 9.28.3
		 */
		orddd_autofil_date_time: function( params, load_dates = 'yes' ) {
			let vendor_id = tyche.orddd.get_vendor_id( params ),
				checkout_options = tyche.orddd.orddd_get_checkout_options( params ),
				field_name = params.orddd_field_name;

			if ( 'no' === params.orddd_is_shipping_text_block || ( ( '' === params.orddd_is_shipping_text_block || tyche.orddd.is_variable_undefined( params.orddd_is_shipping_text_block ) ) && 'delivery_calendar' === checkout_options ) ) {

				let current_date = tyche.orddd.orddd_get_current_day( params ),
					current_day = new Date(),
					delay_days = new Date();

				if ( tyche.orddd.is_variable_valid( current_date ) ) {
					let split_current_date = current_date.split( "-" );
					current_day = new Date( split_current_date[ 1 ] + "/" + split_current_date[ 0 ] + "/" + split_current_date[ 2 ] );
				}

				let if_subscription = 'no',
					_params = tyche.orddd.is_user_on_account_page() ? tyche.orddd.get_account_params() : params,
					orddd_number_of_dates_for_subscription = _params.orddd_number_of_dates_for_subscription,
					orddd_start_date_for_subscription = _params.orddd_start_date_for_subscription,
					delay_date = tyche.orddd.orddd_get_min_date( params );

				if ( 'on' == params.orddd_subscriptions_settings ) {

					if ( tyche.orddd.is_variable_valid( orddd_start_date_for_subscription ) && tyche.orddd.is_variable_valid( orddd_number_of_dates_for_subscription ) ) {

						let start_date = params.orddd_start_date_for_subscription;
						delay_days = new Date();

						if ( tyche.orddd.is_variable_valid( start_date ) ) {
							let split_date = start_date.split( '-' );
							delay_days = new Date( split_date[ 1 ] + '/' + split_date[ 0 ] + '/' + split_date[ 2 ] );
						}

						if_subscription = 'yes';
					}
				}

				if ( 'no' === if_subscription ) {
					delay_days = current_day;

					if ( tyche.orddd.is_variable_valid( delay_date ) ) {
						let split_date = delay_date.split( "-" );
						delay_days = new Date( split_date[ 1 ] + "/" + split_date[ 0 ] + "/" + split_date[ 2 ] );
					}
				}

				if ( isNaN( delay_days ) ) {
					delay_days = new Date();
					delay_days.setDate( delay_days.getDate() + 1 );
				}

				delay_days = tyche.orddd.orddd_get_first_available_date( params, delay_date, delay_days );

				if ( 'on' === params.orddd_subscriptions_settings ) {

					if ( tyche.orddd.is_variable_valid( orddd_start_date_for_subscription ) ) {
						let subscription_date = orddd_start_date_for_subscription;

						delay_days = new Date();
						if ( tyche.orddd.is_variable_valid( subscription_date ) ) {
							let split_subscription_date = subscription_date.split( "-" );
							delay_days = new Date( split_subscription_date[ 1 ] + "/" + split_subscription_date[ 0 ] + "/" + split_subscription_date[ 2 ] );
						}
					}

					let renewal_date = jQuery( "#renewal_delivery_date" ).val();

					if ( tyche.orddd.is_variable_valid( renewal_date ) ) {

						let split_date = renewal_date.split( '-' );
						delay_days = new Date( split_date[ 1 ] + '/' + split_date[ 0 ] + '/' + split_date[ 2 ] );

						if ( isNaN( delay_days ) ) {
							delay_days = new Date();
						}

						if_subscription = 'yes';
					}
				}

				let min_date_to_set = '';
				if ( tyche.orddd.is_variable_valid( delay_days ) ) {
					min_date_to_set = delay_days.getDate() + "-" + ( delay_days.getMonth() + 1 ) + "-" + delay_days.getFullYear();
				}

				if ( tyche.orddd.is_variable_valid( params.orddd_first_autofil_delivery_date ) ) {
					min_date_to_set = params.orddd_first_autofil_delivery_date;
					let autofil_date_split = min_date_to_set.split( "-" );
					delay_days = new Date( autofil_date_split[ 1 ] + "/" + autofil_date_split[ 0 ] + "/" + autofil_date_split[ 2 ] );
				}

				if ( 'on' === tyche.orddd.get_custom_settings_params( params ).orddd_enable_shipping_delivery_date || tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).orddd_enable_shipping_delivery_date ) ) {

					let date_to_set = delay_days;
					jQuery( '#' + field_name ).datepicker( "setDate", date_to_set );
					jQuery( '#h_deliverydate_' + vendor_id ).val( min_date_to_set );

					if ( 'yes' === params.is_dropdown_field ) {
						jQuery( '#' + field_name ).val( min_date_to_set ).select2();

						if ( 'yes' === load_dates ) {
							tyche.orddd.orddd_set_date_from_session( params, true );
						}
					}
					
					if ( 'yes' === load_dates && 'yes' !== params.is_dropdown_field ) {
						tyche.orddd.orddd_set_date_from_session( params );
					}
				}
			}
		},

		/**
		 * Loads the hidden variables.
		 *
		 * @function load_hidden_vars
		 * @since 1.0
		 * @since Updated 9.28.3
		 */
		load_hidden_vars: function( params, value, load_common_settings ) {

			let vendor_id = tyche.orddd.get_vendor_id( params );

			//As IE does not support default parameters, check if its undefined and set to blank
			if ( tyche.orddd.is_variable_undefined( load_common_settings ) ) {
				load_common_settings = '';
			}

			tyche.orddd.update_orddd_params( vendor_id, 'custom_settings', {} );

			jQuery.each( value, function( pkey, pvalue ) {
				//jQuery( "<input>" ).attr({id: pkey, name: pkey, type: "hidden", value: pvalue }).appendTo( "#orddd_dynamic_hidden_vars" );
				tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', pkey ], pvalue );
			} );

			params = tyche.orddd.refresh_orddd_params( params );

			tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_common_days_disabled' ], 'no' );

			if ( 'yes' === params.orddd_categories_settings_common ) {

				tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_delivery_dates' ], '' );

				if ( tyche.orddd.is_variable_valid( params.orddd_common_delivery_dates_for_product_category ) ) {
					let specific_dates = eval( '[' + params.orddd_common_delivery_dates_for_product_category + ']' ),
						disabled_common_days = eval( '[' + params.orddd_common_holidays_for_product_category + ']' );

					let specific_dates_str = '';
					for ( let j = 0; j <= specific_dates.length; j++ ) {
						if ( tyche.orddd.is_variable_valid( [ specific_dates, j ] ) ) {
							if ( -1 !== jQuery.inArray( specific_dates[ j ], disabled_common_days ) ) {
								delete specific_dates[ j ];
							} else {
								specific_dates_str += '"' + specific_dates[ j ] + '",';
							}
						}
					}

					specific_dates_str = specific_dates_str.substring( 0, specific_dates_str.length - 1 );
					tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_delivery_dates' ], specific_dates_str );
					params = tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_specific_delivery_dates' ], 'on' );
				}

				if ( 'yes' === load_common_settings ) {

					// Assign Common delivery days, dates, lockout days and also holidays to the checkout calendar
					// when settings for product categories as well as shipping classes are added and multiple products
					// are added to the cart.
					let common_delivery_days = [];

					if ( tyche.orddd.is_variable_valid( params.orddd_common_delivery_days_for_product_category ) ) {
						common_delivery_days = params.orddd_common_delivery_days_for_product_category;
						common_delivery_days = jQuery.parseJSON( common_delivery_days || '{}' );
					}

					if ( 0 === common_delivery_days.length ) {
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_specific_delivery_dates' ], 'on' );
					}

					for ( let i = 0; i < 7; i++ ) {

						let checked = '';
						if ( !tyche.orddd.is_variable_undefined( common_delivery_days[ "orddd_weekday_" + i ] ) ) {
							checked = 'checked';
						}
						if ( ! tyche.orddd.is_admin_user() ) { 
							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_weekday_' + i ], checked );
						}
					}

					if ( tyche.orddd.is_variable_valid( params.orddd_common_locked_days ) ) {
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_common_locked_days' ], params.orddd_common_locked_days );
					}

					params = tyche.orddd.refresh_orddd_params( params );

					if ( tyche.orddd.is_variable_valid( params.orddd_common_holidays_for_product_category ) ) {
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_delivery_date_holidays' ], params.orddd_common_holidays_for_product_category );
					}

					if ( 0 === common_delivery_days.length && ( '' === tyche.orddd.get_custom_settings_params( params ).orddd_delivery_dates || tyche.orddd.is_variable_undefined( tyche.orddd.get_custom_settings_params( params ).orddd_delivery_dates ) ) ) {
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_common_days_disabled' ], 'yes' );
					}

					// Check for highest next day cutoff
					if ( tyche.orddd.is_variable_valid( params.orddd_highest_cutoff ) ) {
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'is_nextday_cutoff_reached' ], params.orddd_highest_cutoff['is_nextday_cutoff_reached'] );
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_custom_based_next_day_delivery' ], params.orddd_highest_cutoff['orddd_custom_based_next_day_delivery'] );
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'is_sameday_cutoff_reached' ], params.orddd_highest_cutoff['is_sameday_cutoff_reached'] );
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_custom_based_same_day_delivery' ], params.orddd_highest_cutoff['orddd_custom_based_same_day_delivery'] );

						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_disabled_days_str' ], params.orddd_highest_cutoff['orddd_disabled_days_str'] );
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_disabled_weekdays_str' ], params.orddd_highest_cutoff['orddd_disabled_weekdays_str'] );
					}

					if ( tyche.orddd.is_variable_valid( params.orddd_highest_mdt ) ) {

						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_minimumOrderDays' ], params.orddd_highest_mdt['orddd_minimumOrderDays'] );
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_current_date_set' ], params.orddd_highest_mdt['orddd_current_date_set'] );
					}
				}
			}
		},

		/**
		 * Returns the date format in JS date format.
		 *
		 * @function get_js_date_formats
		 * @param {string} date_format - Date format
		 * @returns {string} year_str - JS date format
		 * @since 6.7
		 * @since 9.28.3
		 */
		get_js_date_formats: function( date_format ) {
			let date_str = '',
				month_str = '',
				year_str = '',
				day_str = '';

			switch ( date_format ) {
				case "mm/dd/y":
					date_str = date_format.replace( new RegExp( "\\bdd\\b" ), 'DD' );
					month_str = date_str.replace( new RegExp( "\\bmm\\b" ), 'MM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case "dd/mm/y":
					date_str = date_format.replace( new RegExp( "\\bdd\\b" ), 'DD' );
					month_str = date_str.replace( new RegExp( "\\bmm\\b" ), 'MM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case "y/mm/dd":
					date_str = date_format.replace( new RegExp( "\\bdd\\b" ), 'DD' );
					month_str = date_str.replace( new RegExp( "\\bmm\\b" ), 'MM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case "mm/dd/y, D":
					day_str = date_format.replace( new RegExp( "\\bD\\b" ), 'ddd' );
					date_str = day_str.replace( new RegExp( "\\bdd\\b" ), 'DD' );
					month_str = date_str.replace( new RegExp( "\\bmm\\b" ), 'MM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case "dd.mm.y":
					date_str = date_format.replace( new RegExp( "\\bdd\\b" ), 'DD' );
					month_str = date_str.replace( new RegExp( "\\bmm\\b" ), 'MM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case "y.mm.dd":
					date_str = date_format.replace( new RegExp( "\\bdd\\b" ), 'DD' );
					month_str = date_str.replace( new RegExp( "\\bmm\\b" ), 'MM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case "yy-mm-dd":
					date_str = date_format.replace( new RegExp( "\\bdd\\b" ), 'DD' );
					month_str = date_str.replace( new RegExp( "\\bmm\\b" ), 'MM' );
					year_str = month_str.replace( new RegExp( "\\byy\\b" ), 'YYYY' );
					break;
				case "dd-mm-y":
					date_str = date_format.replace( new RegExp( "\\bdd\\b" ), 'DD' );
					month_str = date_str.replace( new RegExp( "\\bmm\\b" ), 'MM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case 'd M, y':
					date_str = date_format.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bM\\b" ), 'MMM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case 'd M, yy':
					date_str = date_format.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bM\\b" ), 'MMM' );
					year_str = month_str.replace( new RegExp( "\\byy\\b" ), 'YYYY' );
					break;
				case 'd MM, y':
					date_str = date_format.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bMM\\b" ), 'MMMM' );
					year_str = month_str.replace( new RegExp( "\\by\\b" ), 'YY' );
					break;
				case 'd MM, yy':
					date_str = date_format.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bMM\\b" ), 'MMMM' );
					year_str = month_str.replace( new RegExp( "\\byy\\b" ), 'YYYY' );
					break;
				case 'DD, d MM, yy':
					day_str = date_format.replace( new RegExp( "\\bDD\\b" ), 'dddd' );
					date_str = day_str.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bMM\\b" ), 'MMMM' );
					year_str = month_str.replace( new RegExp( "\\byy\\b" ), 'YYYY' );
					break;
				case 'D, M d, yy':
					day_str = date_format.replace( new RegExp( "\\bD\\b" ), 'ddd' );
					date_str = day_str.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bM\\b" ), 'MMM' );
					year_str = month_str.replace( new RegExp( "\\byy\\b" ), 'YYYY' );
					break;
				case 'DD, M d, yy':
					day_str = date_format.replace( new RegExp( "\\bDD\\b" ), 'dddd' );
					date_str = day_str.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bM\\b" ), 'MMM' );
					year_str = month_str.replace( new RegExp( "\\byy\\b" ), 'YYYY' );
					break;
				case 'DD, MM d, yy':
					day_str = date_format.replace( new RegExp( "\\bDD\\b" ), 'dddd' );
					date_str = day_str.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bMM\\b" ), 'MMMM' );
					year_str = month_str.replace( new RegExp( "\\byy\\b" ), 'YYYY' );
					break;
				case 'D, MM d, yy':
					day_str = date_format.replace( new RegExp( "\\bD\\b" ), 'ddd' );
					date_str = day_str.replace( new RegExp( "\\bd\\b" ), 'D' );
					month_str = date_str.replace( new RegExp( "\\bMM\\b" ), 'MMMM' );
					year_str = month_str.replace( new RegExp( "\\byy\\b" ), 'YYYY' );
					break;
			}

			return year_str;
		},

		/**
		 * Returns the Text block information for the shipping method.
		 *
		 * @function orddd_get_text_block_shipping_date
		 * @since 6.7
		 * @since Updated 9.28.3
		 */
		orddd_get_text_block_shipping_date: function( params, delivery_time_seconds ) {
			let shipping_date = '',
				date_format = params.orddd_delivery_date_format,
				js_date_format = tyche.orddd.get_js_date_formats( date_format ),
				current_date = tyche.orddd.orddd_get_current_day( params ),
				current_day = new Date();

			if ( tyche.orddd.is_variable_valid( current_date ) ) {
				let split_current_date = current_date.split( '-' );
				current_day = new Date( split_current_date[ 2 ], ( split_current_date[ 1 ] - 1 ), split_current_date[ 0 ], tyche.orddd.get_general_params().orddd_current_hour, tyche.orddd.get_general_params().orddd_current_minute );
			}

			let current_time = current_day.getTime(),
				current_weekday = current_day.getDay();

			let shipping_info = [];
			if ( tyche.orddd.is_variable_valid( delivery_time_seconds ) && 0 !== delivery_time_seconds ) {
				let cut_off_timestamp = current_time + parseInt( delivery_time_seconds * 60 * 60 * 1000 ),
					cut_off_date = new Date( cut_off_timestamp ),
					cut_off_weekday = cut_off_date.getDay();

				if ( 'on' === params.orddd_enable_shipping_days ) {
					for ( let i = current_weekday; current_time <= cut_off_timestamp; i++ ) {

						if ( i < 0 ) {
							break;
						}

						if ( i >= 0 ) {
							let shipping_day = 'orddd_shipping_day_' + current_weekday,
								shipping_day_check = params[ shipping_day ];

							if ( !tyche.orddd.is_variable_valid( shipping_day_check ) ) {
								current_day.setDate( current_day.getDate() + 1 );
								current_weekday = current_day.getDay();
								current_time = current_day.getTime();
								cut_off_date.setDate( cut_off_date.getDate() + 1 );
								cut_off_timestamp = cut_off_date.getTime();
							} else {
								if ( current_time <= cut_off_timestamp ) {
									current_day.setDate( current_day.getDate() + 1 );
									current_weekday = current_day.getDay();
									current_time = current_day.getTime();
								}
							}
						}
					}
				}

				shipping_info[ 'shipping_date' ] = jQuery.datepicker.formatDate( date_format, cut_off_date );
				shipping_info[ 'hidden_shipping_date' ] = moment( cut_off_date ).format( 'D-M-YYYY' );
			} else {

				shipping_info[ 'shipping_date' ] = jQuery.datepicker.formatDate( date_format, current_day );
				shipping_info[ 'hidden_shipping_date' ] = moment( current_day ).format( 'D-M-YYYY' );
			}
			return shipping_info;
		},

		/**
		 * Loads the removed global weekday hidden fields
		 *
		 *
		 * @function load_weekday_vars
		 *
		 * @since 7.8
		 * @since Updated 9.28.3
		 */

		load_weekday_vars: function( vendor_id, vars ) {
			jQuery.each( vars, function( pkey, pvalue ) {
				if ( tyche.orddd.is_variable_undefined( jQuery( "#" + pkey ).val() ) && !tyche.orddd.is_variable_undefined( pvalue ) ) {
					//jQuery( "<input>" ).attr({id: pkey, name: pkey, type: "hidden", value: pvalue }).insertAfter( "#h_deliverydate" );
					tyche.orddd.update_orddd_params( vendor_id, pkey, pvalue );
				}
			} );
		},

		/**
		 * Concatenation of options for jQuery datepicker
		 *
		 * @function jsonConcat
		 * @memberof orddd_initialize_functions
		 * @param {string} o1 - Options of datepicker
		 * @param {string} o2 - Options of datepicker
		 * @returns {string} o1 - Concatenation of two Options o1 and o2
		 * @since 1.0
		 */
		jsonConcat: function( o1, o2 ) {
			for ( let key in o2 ) {
				o1[ key ] = o2[ key ];
			}

			return o1;
		},

		load_dropdown_dates: function( params ) {

			let vendor_id = tyche.orddd.get_vendor_id( params );

			jQuery( '#h_deliverydate_' + vendor_id ).val( jQuery( '#e_deliverydate_' + vendor_id + ' option:selected' ).val() );

			if ( 'on' === params.orddd_enable_shipping_based_delivery ) {
				let custom_settings = jQuery( '#orddd_unique_custom_settings_' + vendor_id ).val(),
					custom_setting_id = '',
					orddd_applied_custom_settings = tyche.orddd.orddd_get_applied_custom_settings( vendor_id ),
					common_ids = orddd_applied_custom_settings.setting_ids;

				if ( 'global_settings' === custom_settings || '' === custom_settings ) {
					custom_setting_id = 0;
				} else {
					let custom_settings_arr = custom_settings.split( '_' );
					custom_setting_id = custom_settings_arr[ 2 ];
				}

				let number_of_dates = tyche.orddd.orddd_get_number_of_dates( params ),
					xhr = new XMLHttpRequest(),
					rest_url = params.orddd_rest_url + 'orddd/v1/delivery_schedule/' + custom_setting_id + '?number_of_dates=' + number_of_dates;
					if ( -1 !== params.orddd_rest_url.toString().indexOf( 'index.php' ) ) {
						rest_url = params.orddd_rest_url + 'orddd/v1/delivery_schedule/' + custom_setting_id + '&number_of_dates=' + number_of_dates;
					}

				if ( common_ids && common_ids.length > 1 ) {
					let common_ids_str = common_ids.join( ',' );
					rest_url += '&ids=' + common_ids_str;
				}
				rest_url += '&vendor_id=' + vendor_id;

				xhr.open( 'GET', rest_url );

				xhr.onload = function() {
					if ( xhr.readyState === xhr.DONE && 200 === xhr.status ) {
						let response = JSON.parse( xhr.responseText );

						jQuery( '#e_deliverydate_' + vendor_id + '_field' ).attr( "style", "opacity: 1" );
						if ( 1 === jQuery( "#orddd_is_cart" ).val() ) {
							jQuery( '#e_deliverydate_' + vendor_id ).attr( "style", "cursor: pointer !important; max-width:300px" );
						} else {
							jQuery( '#e_deliverydate_' + vendor_id ).attr( "style", "cursor: pointer !important" );
						}

						jQuery( '#e_deliverydate_' + vendor_id ).removeAttr( "disabled" );
						jQuery( '#e_deliverydate_' + vendor_id ).empty();
						
						for ( let key in response ) {
							if( 'select' === key ) {
								jQuery( '#e_deliverydate_' + vendor_id ).append( jQuery( "<option></option>" ).attr( {
									value: key,
									selected: 'selected',
								} ).text( response[ key ] ) );
							} else {
								jQuery( '#e_deliverydate_' + vendor_id ).append( jQuery( "<option></option>" ).attr( "value", key ).text( response[ key ] ) );
							}
						}
						
						jQuery( '#h_deliverydate_' + vendor_id ).val( jQuery( '#e_deliverydate_' + vendor_id ).find(':selected').val() );

						if ( 'on' === params.orddd_enable_autofill_of_delivery_date ) {
							tyche.orddd.orddd_autofil_date_time( params );
						} else {
							tyche.orddd.orddd_set_date_from_session( params, true )
						}

						// Fix #5095. Trigger change event for the date that may have been set from local storage.
						if ( '' !== jQuery( '#e_deliverydate_' + vendor_id ).val() ) {
							jQuery( '#e_deliverydate_' + vendor_id ).trigger( 'change' );
						}
					}
				};

				xhr.send();
			}
		},

		/**
		 * Loads the Custom Date settings on the Delivery Date field.
		 *
		 * @function load_delivery_date
		 * @returns {string} update_settings
		 * @since 3.0
		 * @since Updated 9.28.3
		 */
		load_delivery_date: function( params ) {

			tyche.orddd.fn( function( vendor_id, params ) {
				if ( ! jQuery('#h_deliverydate_' + vendor_id ).length ) {
					input_str = '<input type="hidden" name="h_deliverydate_'  + vendor_id + '" id="h_deliverydate_'  + vendor_id + '" value="">';
					jQuery( "#e_deliverydate_"  + vendor_id ).after( input_str );
				}
			});

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				field_name = params.orddd_field_name,
				string = '',
				enable_delivery_date = '',
				i = 0,
				shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id ),
				update_settings = 'no',
				unique_custom_setting = params.orddd_unique_custom_settings,
				custom_settings = tyche.orddd.orddd_get_applied_custom_settings( vendor_id ),
				custom_settings_to_load = custom_settings.custom_settings_to_load,
				load_common_settings = custom_settings.load_common_settings,
				settings_based_on = custom_settings.settings_based_on,
				timeslot_custom_css = "cursor: pointer !important",
				admin_params = tyche.orddd.get_admin_params(),
				inside_shipping_fields = false,
				general_params = tyche.orddd.get_general_params(),
				field_placement_on_checkout = general_params.field_placement_on_checkout;
				if ( 'before_shipping_order_table' === field_placement_on_checkout || 'after_shipping_order_table' === field_placement_on_checkout ) {
					inside_shipping_fields = true;			
				}
				

			if ( jQuery.inArray( settings_based_on, ['category_shipping', 'categories', 'product_shipping', 'product', 'pickup_location_category'] ) === -1 && 'yes' === custom_settings.load_common_settings ) {
				load_common_settings = 'no';
			}

			if ( params.orddd_is_cart ) {
				timeslot_custom_css = "cursor: pointer !important;max-width:300px";
			}

			let is_text_block = false;
			if ( false === jQuery.isEmptyObject( custom_settings_to_load ) ) {

				let hidden_obj = custom_settings_to_load.hidden_vars,
					hidden_vars = jQuery.parseJSON( hidden_obj || '{}' );

				if ( !tyche.orddd.is_variable_valid( hidden_vars ) ) {
					hidden_vars = [];
				}

				jQuery( '#orddd_dynamic_hidden_vars_' + vendor_id ).empty();
				tyche.orddd.load_hidden_vars( params, hidden_vars, load_common_settings );

				let current_unique_setting_key = custom_settings_to_load.unique_settings_key;
				if ( !tyche.orddd.is_variable_undefined( current_unique_setting_key ) && unique_custom_setting !== current_unique_setting_key ) {

					update_settings = 'yes';
					jQuery( '#orddd_unique_custom_settings_' + vendor_id ).val( current_unique_setting_key );

					tyche.orddd.update_orddd_params( vendor_id, 'orddd_unique_custom_settings', current_unique_setting_key );

					if ( 0 === jQuery( '#' + field_name ).length && 'text_block' !== custom_settings_to_load.orddd_delivery_checkout_options ) {
						jQuery( ".availability_calendar" ).datepicker( "destroy" );
						let specific_dates = params.orddd_specific_delivery_dates,
							recurring_weekdays = params.orddd_recurring_days;

						if ( 'on' === specific_dates && ( '' === recurring_weekdays || 'on' === recurring_weekdays && 'yes' === tyche.orddd.get_custom_settings_params( params ).orddd_is_all_weekdays_disabled ) ) {
							for ( let i = 0; i < 7; i++ ) {
								jQuery( "#orddd_weekday_" + i ).remove();
							}
						}
					} else {

						if ( tyche.orddd.is_admin_user() ) {
							//jQuery( '#admin_time_slot_field_' + vendor_id ).remove();
							//jQuery( '#admin_delivery_date_field_' + vendor_id ).remove();
						} else {
							jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[ for=\"e_deliverydate_" + +vendor_id + "\" ] abbr" ).remove();
							jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeOut();
							jQuery( '#orddd_datepicker_' + vendor_id ).fadeOut();
							jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeOut();
						}

						jQuery( '#h_deliverydate_' + vendor_id ).val( '' );
						jQuery( '#e_deliverydate_' + vendor_id ).val( '' );
						jQuery( '#' + field_name ).datepicker( "destroy" );

						if ( !tyche.orddd.is_variable_undefined( jQuery.fn.datetimepicker ) && 'datetimepicker' === params.orddd_show_datepicker ) {
							jQuery( '#' + field_name ).datetimepicker( "destroy" );
						}

						if ( jQuery( '#orddd_time_slot_' + vendor_id ).parent().hasClass( 'fl-wrap' ) ) {
							jQuery( '#orddd_time_slot_' + vendor_id + '_field'+ ' .fl-wrap' ).empty();
						} else {
							jQuery( '#orddd_time_slot_' + vendor_id + '_field').empty();
						}
						jQuery( '#orddd_time_slot_' + vendor_id + '_duplicate').empty();
						
						jQuery( "#orddd_text_block_" +  vendor_id ).hide();
						jQuery( '#orddd_estimated_shipping_date_' + vendor_id ).val( '' );

						enable_delivery_date = custom_settings_to_load.enable_delivery_date;
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_enable_shipping_delivery_date' ], enable_delivery_date );

						if ( 'on' === enable_delivery_date ) {
							if ( 'delivery_calendar' === custom_settings_to_load.orddd_delivery_checkout_options ) {

								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_delivery_checkout_options' ], 'delivery_calendar' );
								is_text_block = false;

								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_date_field_label' ], params.orddd_field_label );

								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_field_note_text' ], custom_settings_to_load.orddd_field_note_text );
								
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_time_field_label' ], params.orddd_timeslot_field_label );

								let date_field_mandatory = custom_settings_to_load.date_field_mandatory;

								if ( tyche.orddd.is_admin_user() ) {
									//jQuery( "#admin_delivery_fields tr:first" ).before( "<tr id=\"admin_delivery_date_field\" ><td><label class =\"orddd_delivery_date_field_label\"> " + admin_params.orddd_field_name_admin + "</label></td><td><input type=\"text\" id=\"e_deliverydate\" name=\"e_deliverydate\" class=\"e_deliverydate\" style='width:164px' /><input type=\"hidden\" id=\"h_deliverydate\" name=\"h_deliverydate\" /></td></tr>" );
									//jQuery( "#admin_delivery_fields tr:first" ).after( "<tr id=\"admin_time_slot_field\"><td>" + admin_params.orddd_time_field_name_admin + "</td><td><select name=\"orddd_time_slot\" id=\"orddd_time_slot\" class=\"orddd_admin_time_slot\" disabled=\"disabled\" placeholder=\"\"><option value=\"select\">" + params.selectText + "</option></select></td></tr>" );

									if ( 'checked' === date_field_mandatory ) {
										jQuery( "<input>" ).attr( {
											id: 'date_mandatory_for_shipping_method_' + vendor_id,
											name: 'date_mandatory_for_shipping_method_' + vendor_id,
											type: "hidden",
											value: "checked"
										} ).appendTo( '#orddd_dynamic_hidden_vars_' + vendor_id );
										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], 'checked' );
									} else {
										jQuery( "<input>" ).attr( {
											id: 'date_mandatory_for_shipping_method_' + vendor_id,
											name: 'date_mandatory_for_shipping_method_' + vendor_id,
											type: "hidden",
											value: ''
										} ).appendTo( '#orddd_dynamic_hidden_vars_' + vendor_id );

										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], '' );
									}
								} else {
									jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeIn();
									jQuery( '#orddd_datepicker_' + vendor_id ).fadeIn();
									jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeIn();

									if ( '' !== custom_settings_to_load.orddd_date_field_label ) {
										jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"]" ).html( custom_settings_to_load.orddd_date_field_label );
									} else {
										jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"]" ).html( params.orddd_field_label );
									}
									tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_date_field_label' ], custom_settings_to_load.orddd_date_field_label );

									tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_field_note_text' ], custom_settings_to_load.orddd_field_note_text );

									jQuery( '#e_deliverydate_' + vendor_id + '_duplicate').html( jQuery( '#e_deliverydate_' + vendor_id + '_field label').html() );
									

									if ( 'checked' === date_field_mandatory ) {
										jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"]" ).append( "<abbr class=\"required\" title=\"required\">*</abbr>" );
										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], 'checked' );
										jQuery( '#e_deliverydate_' + vendor_id + '_field' ).attr( "class", "form-row form-row-wide validate-required" );
									} else {
										jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"] abbr" ).remove();
										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], '' );
										jQuery( '#e_deliverydate_' + vendor_id + '_field' ).attr( "class", "form-row form-row-wide" );
									}
								}

								if ( '' !== custom_settings_to_load.time_settings && 'on' === tyche.orddd.get_custom_settings_params( params ).orddd_enable_time_slider ) {
									string = custom_settings_to_load.time_settings;
									time_settings = JSON.parse( string );
									is_time_settings_enabled = 'off';
									if ( '' !== time_settings.hourMin || '' !== time_settings.minuteMin ) {
										is_time_settings_enabled = 'on';
									}
									tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_setting_enable_for_shipping_method' ], is_time_settings_enabled );
									jQuery( '#time_setting_enable_for_shipping_method_' + vendor_id ).val( is_time_settings_enabled );
								} else {
									string = "off";
									tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_setting_enable_for_shipping_method' ], 'off' );
									jQuery( '#time_setting_enable_for_shipping_method_' + vendor_id ).val( 'off' );
								}

								if ( !tyche.orddd.is_admin_user() ) {
									if ( 'on' === custom_settings_to_load.time_slots ) {

										let time_slot_field_mandatory = custom_settings_to_load.timeslot_field_mandatory,
											orddd_time_field_label = params.orddd_timeslot_field_label;

										if ( tyche.orddd.is_variable_valid( custom_settings_to_load.orddd_time_field_label ) ) {
											orddd_time_field_label = custom_settings_to_load.orddd_time_field_label;
										}
										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_time_field_label' ], orddd_time_field_label );
										if ( 'checked' === time_slot_field_mandatory ) {
											if ( jQuery( '#orddd_time_slot_' + vendor_id + '_field').children().children().hasClass( 'fl-wrap' ) ) {
												jQuery( '#orddd_time_slot_' + vendor_id + '_field').children().append( "<label for=\"orddd_time_slot_" + vendor_id + "\" class=\"\">" + orddd_time_field_label + "<abbr class=\"required\" title=\"required\">*</abbr></label><select name=\"orddd_time_slot_" + vendor_id + "\" id=\"orddd_time_slot_" + vendor_id + "\" class=\"orddd_custom_time_slot_mandatory_" + vendor_id + "\" disabled=\"disabled\" style=\"" + timeslot_custom_css + "\" placeholder=\"\"><option value=\"select\">" + params.selectText + "</option></select>" );
											} else {
												jQuery( '#orddd_time_slot_' + vendor_id + '_field').append( "<label for=\"orddd_time_slot_" + vendor_id + "\" class=\"\">" + orddd_time_field_label + "<abbr class=\"required\" title=\"required\">*</abbr></label><select name=\"orddd_time_slot_" + vendor_id + "\" id=\"orddd_time_slot_" + vendor_id + "\" class=\"orddd_custom_time_slot_mandatory_" + vendor_id + "\" disabled=\"disabled\" style=\"" + timeslot_custom_css + "\" placeholder=\"\"><option value=\"select\">" + params.selectText + "</option></select>" );
											}

											tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], 'checked' );

											jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "class", "form-row form-row-wide validate-required" );
											jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "style", "opacity: 0.5;" );
										} else {
											if ( jQuery( '#orddd_time_slot_' + vendor_id + '_field').children().children().hasClass( 'fl-wrap' ) ) {
												jQuery( '#orddd_time_slot_' + vendor_id + '_field').children().children().append( "<label for=\"orddd_time_slot_" + vendor_id + "\" class=\"\">" + orddd_time_field_label + "</label><select name=\"orddd_time_slot_" + vendor_id + "\" id=\"orddd_time_slot_" + vendor_id + "\" class=\"orddd_custom_time_slot_mandatory_" + vendor_id + "\" disabled=\"disabled\" style=\"" + timeslot_custom_css + "\" placeholder=\"\"><option value=\"select\">" + params.selectText + "</option></select>" );
											} else {
												jQuery( '#orddd_time_slot_' + vendor_id + '_field').append( "<label for=\"orddd_time_slot_" + vendor_id + "\" class=\"\">" + orddd_time_field_label + "</label><select name=\"orddd_time_slot_" + vendor_id + "\" id=\"orddd_time_slot_" + vendor_id + "\" class=\"orddd_custom_time_slot_mandatory_" + vendor_id + "\" disabled=\"disabled\" style=\"" + timeslot_custom_css + "\" placeholder=\"\"><option value=\"select\">" + params.selectText + "</option></select>" );
											}

											tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );

											jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "class", "form-row form-row-wide" );
											jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "style", "opacity: 0.5;" );
										}

										if ( !orddd__params[0].is_block_cart && !orddd__params[0].is_block_checkout ) {
											jQuery( '#orddd_time_slot_' + vendor_id ).select2();
										}
										
										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'on' );
										
										jQuery( '#orddd_time_slot_' + vendor_id + '_duplicate').html( jQuery( '#orddd_time_slot_' + vendor_id + '_field label').html() );
									
									} else {
										if ( jQuery( '#orddd_time_slot_' + vendor_id ).parent().hasClass( 'fl-wrap' ) ) {
											jQuery( '#orddd_time_slot_' + vendor_id + '_field'+ ' .fl-wrap' ).empty();
										} else {
											jQuery( '#orddd_time_slot_' + vendor_id + '_field').empty();
										}
										jQuery( '#orddd_time_slot_' + vendor_id + '_duplicate').empty();

										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'off' );
									}
								} else {
									if ( 'on' === custom_settings_to_load.time_slots ) {

										let time_slot_field_mandatory = custom_settings_to_load.timeslot_field_mandatory;
										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );

										if ( 'checked' === time_slot_field_mandatory ) {
											tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], 'checked' );
										}

										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'on' );
									} else {
										jQuery( '#admin_time_slot_field_' + vendor_id ).remove();
									}
								}

								let specific_dates = params.orddd_specific_delivery_dates,
									recurring_weekdays = params.orddd_recurring_days;

								if ( 'on' === specific_dates && ( '' === recurring_weekdays || 'on' === recurring_weekdays && 'yes' === tyche.orddd.get_custom_settings_params( params ).orddd_is_all_weekdays_disabled ) ) {
									for ( let i = 0; i < 7; i++ ) {
										jQuery( '#orddd_weekday_' + i ).remove();
									}
								}

								tyche.orddd.update_orddd_params( vendor_id, 'orddd_is_shipping_text_block', 'no' );

								jQuery( "#orddd_text_block_" +  vendor_id ).hide();
								jQuery( "#orddd_estimated_shipping_date" ).val( '' );
								if ( tyche.orddd.is_variable_valid( custom_settings_to_load.orddd_field_note_text ) ) {
									jQuery( 'small.orddd_field_note' ).text( custom_settings_to_load.orddd_field_note_text );
									jQuery('#e_deliverydate_' + vendor_id + '_field').find(".orddd_field_note[data-vendor-id='" + vendor_id + "'], br.orddd_field_br").remove();
									jQuery( '#e_deliverydate_' + vendor_id + '_field' ).append( "<br class='orddd_field_br'><small class='orddd_field_note' data-vendor-id='" + vendor_id + "'>" + custom_settings_to_load.orddd_field_note_text + "</small>" );
								}
							} else if ( 'text_block' === custom_settings_to_load.orddd_delivery_checkout_options ) {
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_delivery_checkout_options' ], 'text_block' );

								is_text_block = true;

								jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeOut();
								jQuery( '#orddd_datepicker_' + vendor_id ).fadeOut();
								jQuery( '#e_deliverydate_' + vendor_id ).val( '' );
								jQuery( '#h_deliverydate_' + vendor_id ).val( '' );

								jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"] abbr" ).remove();
								jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeOut();


								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], '' );
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'off' );
								tyche.orddd.update_orddd_params( vendor_id, 'orddd_is_shipping_text_block', 'yes' );
								jQuery( "#orddd_text_block_" + vendor_id ).show();

								let shipping_date = tyche.orddd.orddd_get_text_block_shipping_date( params, custom_settings_to_load.orddd_minimum_delivery_time ),
									orddd_between_range = custom_settings_to_load.orddd_min_between_days + "-" + custom_settings_to_load.orddd_max_between_days;

								jQuery( "#orddd_min_range_" + vendor_id ).html( custom_settings_to_load.orddd_min_between_days );
								jQuery( "#orddd_max_range_" + vendor_id ).html( custom_settings_to_load.orddd_max_between_days );
								jQuery( "#shipping_date_" + vendor_id ).html( shipping_date[ 'shipping_date' ] );
								jQuery( "#orddd_estimated_shipping_date_" + vendor_id ).val( shipping_date[ 'hidden_shipping_date' ] );
							}
						} else {
							if ( !tyche.orddd.is_admin_user() ) {
								jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeOut();
								jQuery( '#orddd_datepicker_' + vendor_id ).fadeOut();
								jQuery( '#e_deliverydate_' + vendor_id ).val( '' );
								jQuery( '#h_deliverydate_' + vendor_id ).val( '' );
								jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"] abbr" ).remove();

								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], '' );

								jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeOut();
								jQuery( "#orddd_text_block_" + vendor_id  ).hide();
								jQuery( "#orddd_estimated_shipping_date" ).val( '' );

								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'off' );

							} else {
								jQuery( "#admin_delivery_fields" ).empty();
								jQuery( "#is_virtual_product" ).html( "Delivery is not available for the shipping method." )
							}
						}
					}
				} else {
					enable_delivery_date = custom_settings_to_load.enable_delivery_date;
					tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_enable_shipping_delivery_date' ], enable_delivery_date );

					if ( 'on' === enable_delivery_date ) {

						if ( 'delivery_calendar' === custom_settings_to_load.orddd_delivery_checkout_options ) {

							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_delivery_checkout_options' ], 'delivery_calendar' );

							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_date_field_label' ], custom_settings_to_load.orddd_date_field_label );

							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_field_note_text' ], custom_settings_to_load.orddd_field_note_text );
								
							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_time_field_label' ], custom_settings_to_load.orddd_time_field_label );

							
							is_text_block = false;

							let date_field_mandatory = custom_settings_to_load.date_field_mandatory;
							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], '' );

							if ( 'checked' === date_field_mandatory ) {
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], 'checked' );
							}

							if ( tyche.orddd.is_variable_valid( custom_settings_to_load.time_settings ) && 'on' === tyche.orddd.get_custom_settings_params( params ).orddd_enable_time_slider ) {
								string = custom_settings_to_load.time_settings;
								time_settings = JSON.parse( string );
								is_time_settings_enabled = 'off';
								if ( '' !== time_settings.hourMin || '' !== time_settings.minuteMin ) {
									is_time_settings_enabled = 'on';
								}
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_setting_enable_for_shipping_method' ], is_time_settings_enabled );
								jQuery( '#time_setting_enable_for_shipping_method_' + vendor_id ).val( is_time_settings_enabled );
							} else {
								string = "off";
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_setting_enable_for_shipping_method' ], 'off' );
								jQuery( '#time_setting_enable_for_shipping_method_' + vendor_id ).val( 'off' );
							}

							if ( !tyche.orddd.is_admin_user() ) {
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'off' );
							}

							if ( 'on' === custom_settings_to_load.time_slots ) {
								let time_slot_field_mandatory = custom_settings_to_load.timeslot_field_mandatory;
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );

								if ( 'checked' === time_slot_field_mandatory ) {
									tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], 'checked' );
								}

								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'on' );
							}
						} else if ( 'text_block' === custom_settings_to_load.orddd_delivery_checkout_options ) {
							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'orddd_delivery_checkout_options' ], 'text_block' );

							// Empty the delivery date field value and h_deliverydate hidden field value when
							// text block option is selected for the custom delivery setting.
							// This fields has value when the Auto populate delivery date is enabled.
							is_text_block = true;

							jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeOut();
							jQuery( '#orddd_datepicker_' + vendor_id ).fadeOut();

							jQuery( '#e_deliverydate_' + vendor_id ).val( '' );
							jQuery( '#h_deliverydate_' + vendor_id ).val( '' );

							jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"] abbr" ).remove();
							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], '' );

							jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeOut();

							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );
							tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'off' );
							tyche.orddd.update_orddd_params( vendor_id, 'orddd_is_shipping_text_block', 'yes' );

							jQuery( "#orddd_text_block_" + vendor_id ).show();

							let shipping_date = tyche.orddd.orddd_get_text_block_shipping_date( params, custom_settings_to_load.orddd_minimum_delivery_time ),
								orddd_between_range = custom_settings_to_load.orddd_min_between_days + "-" + custom_settings_to_load.orddd_max_between_days;

							jQuery( "#orddd_min_range_" + vendor_id ).html( custom_settings_to_load.orddd_min_between_days );
							jQuery( "#orddd_max_range_" + vendor_id ).html( custom_settings_to_load.orddd_max_between_days );
							jQuery( "#shipping_date_" + vendor_id ).html( shipping_date[ 'shipping_date' ] );
							jQuery( "#orddd_estimated_shipping_date_" + vendor_id ).val( shipping_date[ 'hidden_shipping_date' ] );
						}
					}

					if ( 'on' !== enable_delivery_date && !tyche.orddd.is_admin_user() ) {
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], '' );
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );
						tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'off' );
					}
				}
			} else {
				if ( 'global_settings' !== unique_custom_setting ) {

					if ( 'on' === params.enable_delivery_date && 'delivery_calendar' == params.orddd_delivery_checkout_options ) {
					is_text_block = false;
					if ( !tyche.orddd.is_admin_user() ) {
						jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeIn();
						jQuery( '#orddd_datepicker_' + vendor_id ).fadeIn();
						jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeIn();
					}
				}

					let enabled_weekdays = params.orddd_load_delivery_date_var,
						hidden_enabled_weekdays_var = jQuery.parseJSON( enabled_weekdays );

					if ( null === hidden_enabled_weekdays_var ) {
						hidden_enabled_weekdays_var = [];
					}

					tyche.orddd.load_weekday_vars( vendor_id, hidden_enabled_weekdays_var );

					update_settings = 'yes';
					jQuery( '#orddd_unique_custom_settings_' + vendor_id ).val( "global_settings" );

					tyche.orddd.update_orddd_params( vendor_id, 'orddd_unique_custom_settings', 'global_settings' );
					tyche.orddd.update_orddd_params( vendor_id, 'custom_settings', {} );

					enable_delivery_date = params.enable_delivery_date;

					if ( 'orddd_datepicker' !== field_name && 0 === jQuery( '#' + field_name ).length && 'text_block' !== params.orddd_delivery_checkout_options ) {
						jQuery( "#orddd_dynamic_hidden_vars" ).empty();
						jQuery( ".availability_calendar" ).datepicker( "destroy" );
					} else {

						if ( tyche.orddd.is_admin_user() ) {
							//jQuery( "#admin_time_slot_field" ).remove();
							//jQuery( "#admin_delivery_date_field" ).remove();
						}

						if ( !tyche.orddd.is_admin_user() ) {
							jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[ for=\"e_deliverydate_" + vendor_id + "\" ] abbr" ).remove();
							jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeOut();
							jQuery( '#orddd_datepicker_' + vendor_id ).fadeOut();
							jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeOut();

							if ( jQuery( '#torddd_time_slot_' + vendor_id ).parent().hasClass( 'fl-wrap' ) ) {
								jQuery( '#orddd_time_slot_' + vendor_id + '_field'+ ' .fl-wrap' ).empty();
							} else {
								jQuery( '#orddd_time_slot_' + vendor_id + '_field').empty();
							}
							
							jQuery( '#orddd_time_slot_' + vendor_id + '_duplicate').empty();
						}

						jQuery( '#h_deliverydate_' + vendor_id ).val( '' );
						jQuery( '#e_deliverydate_' + vendor_id ).val( '' );
						jQuery( '#' + field_name ).datepicker( "destroy" );

						// TODO: Need to change this code for Bakery theme
						// as when using Bakery theme, it gives an error on Checkout page
						// and adding this condition below
						//if( typeof( jQuery( "#e_deliverydate" ).datetimepicker() ) !== "undefined" &&
						// fixes the error on Checkout page for Bakery theme, but it creates errors
						// for Pickup Location & when editing on My Account page
						// For My Account page: if( '1' == jQuery( "#orddd_is_account_page" ).val() ) {
						if ( !tyche.orddd.is_variable_undefined( jQuery.fn.datetimepicker ) && 'datetimepicker' === params.orddd_show_datepicker ) {
							jQuery( '#' + field_name ).datetimepicker( "destroy" );
						}

						jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[ for=\"e_deliverydate_" + vendor_id + "\" ] abbr" ).remove();

						if ( 'on' === enable_delivery_date ) {
							if ( 'delivery_calendar' == params.orddd_delivery_checkout_options ) {
								is_text_block = false;

								if ( !tyche.orddd.is_admin_user() ) {
									jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeIn();
									jQuery( '#orddd_datepicker_' + vendor_id ).fadeIn();
									jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeIn();
								}

								if ( tyche.orddd.is_admin_user() ) {
									if ( jQuery( "#admin_delivery_date_field" ).length == 0 ) {
										jQuery( "#admin_delivery_fields tr:first" ).before( "<tr id=\"admin_delivery_date_field\" ><td><label class =\"orddd_delivery_date_field_label\">" + admin_params.orddd_field_name_admin + ': </label></td><td><input type="text" id="e_deliverydate" name="e_deliverydate" class="e_deliverydate" /><input type="hidden" id="h_deliverydate" name="h_deliverydate" /></td></tr>' );
									}
									// Time slot field is not present and the order uses a time slot, then display the field
									let fixed_time = 'off';
									if ( jQuery( '#orddd_fixed_time' ).length > 0 ) {
										fixed_time = jQuery( '#orddd_fixed_time' ).val();
									}

									if ( jQuery( "#admin_time_slot_field" ).length == 0 && fixed_time != 'on' ) {
										jQuery( "#admin_delivery_fields tr:first" ).after( "<tr id=\"admin_time_slot_field\"><td>" + admin_params.orddd_time_field_name_admin + "</td><td><select name=\"orddd_time_slot\" id=\"orddd_time_slot\" class=\"orddd_admin_time_slot\" disabled=\"disabled\" placeholder=\"\"><option value=\"select\">" + params.selectText + "</option></select></td></tr>" );

									}
									if ( jQuery( "#save_delivery_date_button" ).length == 0 ) {
										jQuery( "#admin_delivery_fields tr:second" ).after( "<tr id=\"save_delivery_date_button\"><td><input type=\"button\" value=\"Update\" id=\"save_delivery_date\" class=\"save_button\"></td></tr>" );
									}
								}

								jQuery( '#e_deliverydate_' + vendor_id ).val( '' );
								jQuery( "#orddd_dynamic_hidden_vars" ).empty();
								jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"]" ).html( params.orddd_field_label );

								let time_slot_enabled = params.orddd_enable_time_slot;

								if ( tyche.orddd.is_admin_user() && 'on' !== time_slot_enabled ) {
									jQuery( "#admin_time_slot_field" ).remove();
								}

								if ( !tyche.orddd.is_admin_user() ) {
									if ( ( jQuery( '#orddd_time_slot_' + vendor_id + '_field').is( ":empty" ) || jQuery( '#orddd_time_slot_' + vendor_id + '_field').children().children().hasClass( 'fl-wrap' ) ) && 'on' === time_slot_enabled ) {
										let time_slot_field_mandatory = params.orddd_timeslot_field_mandatory,
											required_string_1 = '',
											required_string_2 = '';

										tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );

										if ( 'checked' === time_slot_field_mandatory ) {
											required_string_1 = " <abbr class=\"required\" title=\"required\">*</abbr> ";
											required_string_2 = " validate-required ";
											tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], 'checked' );
										}

										let $time_slot_field_element = jQuery( '#orddd_time_slot_' + vendor_id + '_field');

										if ( jQuery( '#orddd_time_slot_' + vendor_id + '_field').children().children().hasClass( 'fl-wrap' ) ) {
											$time_slot_field_element = jQuery( '#orddd_time_slot_' + vendor_id + '_field').children().children();
										}

										$time_slot_field_element.append( "<label for=\"orddd_time_slot_" + vendor_id + "\" class=\"\">" + params.orddd_timeslot_field_label + required_string_1 + "</label><select name=\"orddd_time_slot_" + vendor_id + "\" id=\"orddd_time_slot_" + vendor_id + "\" class=\"orddd_custom_time_slot_mandatory\" disabled=\"disabled\" style=\"" + timeslot_custom_css + "\" placeholder=\"\"><option value=\"select\">" + params.selectText + "</option></select>" );

										jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "class", "form-row form-row-wide" + required_string_2 );
										jQuery( '#orddd_time_slot_' + vendor_id + '_field').attr( "style", "opacity: 0.5;" );
										if ( !orddd__params[0].is_block_cart && !orddd__params[0].is_block_checkout ) {
											jQuery( '#orddd_time_slot_' + vendor_id ).select2();
										}
										
										jQuery( '#orddd_time_slot_' + vendor_id + '_duplicate').html( jQuery( '#orddd_time_slot_' + vendor_id + '_field label').html() );
									
									}

									let date_field_mandatory = params.orddd_date_field_mandatory;
									if ( 'checked' === date_field_mandatory ) {
										jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[ for = \"e_deliverydate_" + vendor_id + "\" ]" ).append( "<abbr class=\"required\" title=\"required\">*</abbr>" );
										jQuery( '#e_deliverydate_' + vendor_id + '_field' ).attr( "class", "form-row form-row-wide validate-required" );
									} else {
										jQuery( '#e_deliverydate_' + vendor_id + '_field' ).attr( "class", "form-row form-row-wide" );
									}
									
									jQuery( '#e_deliverydate_' + vendor_id + '_duplicate').html( jQuery( '#e_deliverydate_' + vendor_id + '_field label').html() );
									
								}

								jQuery( "#orddd_text_block_" +  vendor_id ).hide();
								jQuery( "#orddd_estimated_shipping_date_" +  vendor_id ).val( '' );
								tyche.orddd.update_orddd_params( vendor_id, 'orddd_is_shipping_text_block', 'no' );
								jQuery('#e_deliverydate_' + vendor_id + '_field').find(".orddd_field_note[data-vendor-id='" + vendor_id + "'], br.orddd_field_br").remove();
								if ( tyche.orddd.is_variable_valid( params.orddd_field_note_text ) ) {
									jQuery( '#e_deliverydate_' + vendor_id + '_field' ).append( "<br class='orddd_field_br'><small class='orddd_field_note' data-vendor-id='" + vendor_id + "'>" + params.orddd_field_note_text + "</small>" );
								}
							} else if ( 'text_block' === params.orddd_delivery_checkout_options ) {

								is_text_block = true;

								jQuery( '#e_deliverydate_' + vendor_id + '_field' ).fadeOut();
								jQuery( '#orddd_datepicker_' + vendor_id ).fadeOut();
								jQuery( '#e_deliverydate_' + vendor_id ).val( '' );
								jQuery( '#h_deliverydate_' + vendor_id ).val( '' );
								jQuery( '#e_deliverydate_' + vendor_id + '_field' + " label[for=\"e_deliverydate_" + vendor_id + "\"] abbr" ).remove();

								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'date_mandatory_for_shipping_method' ], '' );

								jQuery( '#orddd_time_slot_' + vendor_id + '_field').fadeOut();
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_mandatory_for_shipping_method' ], '' );
								tyche.orddd.update_orddd_params( vendor_id, [ 'custom_settings', 'time_slot_enable_for_shipping_method' ], 'off' );
								tyche.orddd.update_orddd_params( vendor_id, 'orddd_is_shipping_text_block', 'yes' );

								let shipping_date = tyche.orddd.orddd_get_text_block_shipping_date( params, params.orddd_global_minimum_delivery_time );

								jQuery( "#orddd_text_block_" +  vendor_id ).show();
								jQuery( "#orddd_min_range_" +  vendor_id ).html( params.orddd_min_between_days );
								jQuery( "#orddd_max_range_" +  vendor_id ).html( params.orddd_max_between_days );
								if ( '' !== custom_settings.settings_based_on ) {
									jQuery( "#shipping_date_" +  vendor_id ).html( shipping_date[ 'shipping_date' ] );
									jQuery( "#orddd_estimated_shipping_date_" +  vendor_id ).val( shipping_date[ 'hidden_shipping_date' ] );
								}
							}
						}
					}
				}
			}

			if ( 'yes' === update_settings ) {
				if ( 0 === jQuery( '#' + field_name ).length) {

					let a = {
							firstDay: parseInt( params.orddd_start_of_week ),
							beforeShowDay: function( date ) {
								return tyche.orddd.chd( params, date );
							}
						},
						b, c;

					if ( "on" === tyche.orddd.get_custom_settings_params( params ).orddd_custom_based_same_day_delivery || "on" === params[ 'custom_settings' ].orddd_custom_based_next_day_delivery ) {
						b = tyche.orddd.maxdt( params );
					} else if ( '' === params[ 'custom_settings' ].orddd_custom_based_same_day_delivery && '' === params[ 'custom_settings' ].orddd_custom_based_next_day_delivery ) {
						b = tyche.orddd.avd( params );
					} else if ( "on" === params.orddd_same_day_delivery || "on" === params.orddd_next_day_delivery ) {
						b = tyche.orddd.maxdt( params );
					} else {
						b = tyche.orddd.avd( params );
					}

					c = {
						minDate: b.minDate,
						maxDate: b.maxDate
					};

					let option_str = {};
					option_str = tyche.orddd.jsonConcat( option_str, a );
					option_str = tyche.orddd.jsonConcat( option_str, c );

					if ( tyche.orddd.is_admin_user() ) {
						option_str[ 'onSelect' ] = function( date, inst ) {
							tyche.orddd.show_admin_times( params, date, inst );
						}
					}

					jQuery( ".availability_calendar" ).datepicker( option_str );
					jQuery( '.undefined' ).addClass( "ui-datepicker-unselectable" );
					jQuery( '.ui-state-default' ).replaceWith( function() {
						return jQuery( "<span class='ui-state-default'/>" ).append( jQuery( this ).contents() );
					} );
				} else {

					if ( 'yes' === params.is_dropdown_field && 'on' === enable_delivery_date && !is_text_block && ( ! inside_shipping_fields ) ) {
						tyche.orddd.load_dropdown_dates( params );
						return;
					}

					let date_format = params.orddd_delivery_date_format,
						is_inline = params.orddd_is_inline;

					let a = {
						firstDay: parseInt( params.orddd_start_of_week ),
						beforeShowDay: function( date ) {
							return tyche.orddd.chd( params, date );
						},
						dateFormat: date_format,
						onClose: function( dateStr, inst ) {
							tyche.orddd.orddd_on_close( params, dateStr, inst );
						},
						onSelect: function( date, inst ) {
							tyche.orddd.show_times_custom( params, date, inst );
						}
					}

					if ( "on" === params[ 'custom_settings' ].orddd_custom_based_same_day_delivery || "on" === params[ 'custom_settings' ].orddd_custom_based_next_day_delivery ) {
						var avd_obj = tyche.orddd.maxdt( params );
						var b = '1' == is_inline ? {
							beforeShow: tyche.orddd.maxdt( params )
						} : {
							beforeShow: function( date, inst ) {
								return tyche.orddd.maxdt( params, date, inst );
							}
						};
					} else if ( '' === params[ 'custom_settings' ].orddd_custom_based_same_day_delivery && '' === params[ 'custom_settings' ].orddd_custom_based_next_day_delivery ) {
						var avd_obj = tyche.orddd.avd( params );
						var b = '1' == is_inline ? {
							beforeShow: tyche.orddd.avd( params )
						} : {
							beforeShow: function( date, inst ) {
								return tyche.orddd.avd( params, date, inst );
							}
						};
					} else if ( "on" === params.orddd_same_day_delivery || "on" === params.orddd_next_day_delivery ) {
						var avd_obj = tyche.orddd.maxdt( params );
						var b = '1' == is_inline ? {
							beforeShow: tyche.orddd.maxdt( params )
						} : {
							beforeShow: function( date, inst ) {
								return tyche.orddd.maxdt( params, date, inst );
							}
						};
					} else {
						var avd_obj = tyche.orddd.avd( params );
						var b = is_inline ? {
							beforeShow: tyche.orddd.avd( params )
						} : {
							beforeShow: function( date, inst ) {
								return tyche.orddd.avd( params, date, inst );
							}
						};
					}

					let time_settings_enabled = params.orddd_enable_time_slider,
						clear_button_text = {
							showButtonPanel: true,
							closeText: params.clearText
						}

					if ( ( '' !== string && 'off' !== string ) || ( '' === string && 'on' === time_settings_enabled ) ) {
						clear_button_text = {};
					}

					let option_str = {};
					option_str = tyche.orddd.jsonConcat( option_str, a );
					option_str = tyche.orddd.jsonConcat( option_str, b );
					option_str = tyche.orddd.jsonConcat( option_str, clear_button_text );

					option_str[ 'minDate' ] = avd_obj.minDate;
					option_str[ 'maxDate' ] = avd_obj.maxDate;
					option_str[ 'numberOfMonths' ] = avd_obj.numberOfMonths;
					// option_str['altField'] 	='#e_deliverydate';

					if ( tyche.orddd.is_admin_user() ) {
						option_str[ 'onSelect' ] = function( date, inst ) {
							tyche.orddd.show_admin_times( params, date, inst );
						}
					}

					if ( '' !== string && 'off' !== string ) {
						let c = jQuery.parseJSON( string ),
							hour_min = parseInt( c.hourMin ),
							hour_max = parseInt( c.hourMax ),
							minute_min = parseInt( c.minuteMin ),
							minute_max = parseInt( c.minuteMax ),
							step_minute = parseInt( c.stepMinute ),
							time_format = ( c.timeFormat );

						option_str = tyche.orddd.jsonConcat( option_str, {
							hourMin: hour_min,
							hourMax: hour_max,
							minuteMin: minute_min,
							minuteMax: minute_max,
							stepMinute: step_minute,
							timeFormat: time_format
						} );

						jQuery( '#' + field_name ).datetimepicker( option_str ).focus( function( event ) {
							jQuery( this ).trigger( "blur" );
							jQuery.datepicker.afterShow( event );
						} );
					} else if ( '' === string && 'on' === time_settings_enabled ) {
						let options = params.orddd_option_str,
							before_df_arr = options.split( '&' ),
							c = {};

						jQuery.each( before_df_arr, function( key, value ) {
							if ( tyche.orddd.is_variable_valid( value ) ) {
								let split_value = value.split( ":" );

								if ( 2 !== split_value.length ) {
									let str = split_value[ 1 ] + ":" + split_value[ 2 ];
									c[ split_value[ 0 ] ] = str.trim().replace( /'/g, '' );
								} else if ( 'hourMax' === split_value[ 0 ] || 'hourMin' === split_value[ 0 ] || 'stepMinute' === split_value[ 0 ] ) {
									c[ split_value[ 0 ] ] = parseInt( split_value[ 1 ].trim() );
								} else if ( 'minuteMin' === split_value[ 0 ] ) {
									return;
								} else if ( 'beforeShow' === split_value[ 0 ] ) {
									if ( "on" === params.orddd_same_day_delivery || "on" === params.orddd_next_day_delivery ) {
										c[ split_value[ 0 ] ] = tyche.orddd.maxdt( params );
									} else {
										c[ split_value[ 0 ] ] = tyche.orddd.avd( params );
									}
								} else {
									c[ split_value[ 0 ] ] = split_value[ 1 ].trim().replace( /'/g, '' );
								}
							}
						} );

						option_str = tyche.orddd.jsonConcat( option_str, c );
						jQuery( '#' + field_name ).datetimepicker( option_str ).focus( function( event ) {
							jQuery( this ).trigger( "blur" );
							jQuery.datepicker.afterShow( event );
						} );

						return;
					}

					jQuery( '#' + field_name ).datepicker( option_str ).focus( function( event ) {
						jQuery( this ).trigger( "blur" );
						jQuery.datepicker.afterShow( event );
					} );
				}

				let orddd_available_dates_color = jQuery( "#orddd_available_dates_color" ).val() + '59',
					orddd_booked_dates_color = jQuery( "#orddd_booked_dates_color" ).val() + '59';

				if ( 'on' === params.orddd_show_partially_booked_dates ) {
					jQuery( ".partially-booked" ).children().attr( 'style', 'background: linear-gradient(to bottom right, ' + orddd_booked_dates_color + ' 0%, ' + orddd_booked_dates_color + ' 50%, ' + orddd_available_dates_color + ' 50%, ' + orddd_available_dates_color + ' 100%);' );
				}

				jQuery( ".available-deliveries" ).children().attr( 'style', 'background: ' + orddd_available_dates_color + ' !important;' );

			}

			return update_settings;
		},

		/**
		 * Update settings on change of Pickup Location.
		 * @since Updated 9.28.3
		 */
		select_pickup_location: function( e ) {
			params = e.data;
			vendor_id = tyche.orddd.get_vendor_id( params );
			if ( 'on' == params.orddd_enable_shipping_based_delivery ) {
				
				let update_settings = tyche.orddd.load_delivery_date( params );
				if ( 'yes' === update_settings && 'on' === params.orddd_enable_autofill_of_delivery_date ) {
					tyche.orddd.fn( function( vendor_id, params ) {
						tyche.orddd.orddd_autofil_date_time( params );
					} );
				}
			}

			let location = jQuery( this ).val();

			if ( null === location ) {
				location = 'select_location';
			}

			localStorage.setItem( 'orddd_location_' + vendor_id + '_session', location );
		},

		/**
		 * Update settings on change of shipping method.
		 * @since Updated 9.28.3
		 */
		select_shipping_method: function( e ) {
			params = e.data;
			let shipping_method = jQuery( this ).val();
			if ( 'on' === params.enable_order_type ) {
				tyche.orddd.sync_order_type_with_shipping( shipping_method, params );
			}
			if ( 'on' == tyche.orddd.get_general_params().orddd_enable_shipping_based_delivery ) {
				tyche.orddd.fn( function( vendor_id, params ) {
					localStorage.removeItem( 'orddd_storage_next_time_' + vendor_id );
					localStorage.removeItem( 'orddd_deliverydate_session_' + vendor_id );
					localStorage.removeItem( 'h_deliverydate_session_' + vendor_id );
					localStorage.removeItem( 'orddd_time_slot_' + vendor_id );
				} );
			}

			tyche.orddd.orddd_update_delivery_session();
		},

		/**
		 * Update settings on click of shipping method when WC Checkout plugin is active.
		 * @since Updated 11.1.0
		 */
		select_shipping_method_for_wc_checkout: function( e ) {
			params = e.data;
			var shipping_method_id   = jQuery(this).attr('for');
    		let shipping_method      = jQuery( '#' + shipping_method_id ).val();
			if ( 'on' === params.enable_order_type ) {
				tyche.orddd.sync_order_type_with_shipping( shipping_method, params );
			}
			if ( 'on' == tyche.orddd.get_general_params().orddd_enable_shipping_based_delivery ) {
				tyche.orddd.fn( function( vendor_id, params ) {
					localStorage.removeItem( 'orddd_storage_next_time_' + vendor_id );
					localStorage.removeItem( 'orddd_deliverydate_session_' + vendor_id );
					localStorage.removeItem( 'h_deliverydate_session_' + vendor_id );
					localStorage.removeItem( 'orddd_time_slot_' + vendor_id );
				} );
			}

			tyche.orddd.orddd_update_delivery_session();
		},
		
		select_order_type: function( e ) {
			params = e.data;
			let order_type = jQuery( this ).val();
			localStorage.setItem( 'orddd_order_type', order_type );
			tyche.orddd.sync_shipping_with_order_type( order_type );
			if ( 'yes' === params.order_type_hide_shipping_fields ) {
				tyche.orddd.hide_shipping_address_fields( order_type, params );
			}

			if ( 'on' === tyche.orddd.get_general_params().orddd_enable_shipping_based_delivery ) {
				tyche.orddd.orddd_update_delivery_session();
			}
			
		},

		sync_shipping_with_order_type: function( order_type ) {
			jQuery( 'select.shipping_method, input[name^="shipping_method"][type="radio"], input[name^="shipping_method"][type="hidden"]' ).each( function() {
				var shipping = jQuery( this ).val();
				if ( 'pickup' === order_type && shipping.indexOf( 'local_pickup' ) !== -1 ) {
					jQuery( this ).prop('checked', true );
					return false;
				} else if( 'delivery' === order_type && shipping.indexOf( 'local_pickup' ) == -1 ) {
					jQuery( this ).prop('checked', true );
					return false;
				}

			} );
		},

		sync_order_type_with_shipping: function( shipping_method, params ) {
			if ( ! params.wc_needs_shipping ) {
				return;
			}

			if( shipping_method.indexOf('local_pickup') !== -1 ) {
				jQuery( 'input[name="orddd_order_type"][value="pickup"]').prop('checked', true );
				localStorage.setItem( 'orddd_order_type', 'pickup' );
			} else {
				jQuery( 'input[name="orddd_order_type"][value="delivery"]').prop('checked', true );
				localStorage.setItem( 'orddd_order_type', 'delivery' );
			}
		},

		/**
		 * Hide the shipping address fields when Pickup is selected
		 */
		hide_shipping_address_fields: function( order_type ,params ) {
			if( 'pickup' === order_type ) {
				jQuery( '#ship-to-different-address input' ).prop( 'checked', false ).change().closest('h3').hide();
			} else if ( 'shipping' === params.orddd_ship_to_destination ) {
				jQuery( '#ship-to-different-address input' ).prop( 'checked', true ).change().closest('h3').show();
			} else {
				jQuery( '#ship-to-different-address input' ).prop( 'checked', false ).change().closest('h3').show();
			}
		},

		/**
		 * Disable date field until the address is entered.
		 * @since Updated 9.28.3
		 */
		maybe_disable_delivery_field: function() {
			if ( "on" === tyche.orddd.get_general_params().orddd_enable_shipping_based_delivery && 'yes' === tyche.orddd.get_general_params().orddd_disable_delivery_fields ) {

				tyche.orddd.fn( function( vendor_id, params ) {
					let field_name = params.orddd_field_name;

					jQuery( '#' + field_name ).datepicker( "option", "disabled", true );
					jQuery( '#orddd_time_slot_' + vendor_id ).attr( "disabled", "disabled" );
				} );
			}
		},

		/**
		 * Update the delivery calendar when an item is removed from the cart.
		 * @since Updated 9.28.3
		 */
		update_cart_settings: function( event, xhr, options ) {

			//don't execute for get_refreshed_fragments as it will lead to infinite loop.
			if ( options.url.indexOf( "wc-ajax=get_refreshed_fragments" ) !== -1 ) {
				return;
			}

			if ( options.url.indexOf( "update_order_review" ) > -1 && '1' === tyche.orddd.get_general_params().update_order_review ) {

				let do_initialize = false;

				tyche.orddd.fn( function( vendor_id, params ) {

					let field_name = params.orddd_field_name;

					if ( jQuery( '#' + field_name ).length > 0 ) {
						if ( null === jQuery( '#' + field_name ).datepicker( "getDate" ) ) {
							do_initialize = true;
						}
					}
				} );

				if ( do_initialize ) {
					tyche.orddd.init_datepicker();
				}
			}

			// Update the custom settings when an item is removed from cart.
			if ( options.url.indexOf( "cart/?remove_item=" ) !== -1 || options.url.indexOf( "cart/?undo_item=" ) !== -1 ) {
				if ( xhr.statusText != "abort" ) {
					tyche.orddd.orddd_update_delivery_session( 'cart_delete' );
				}
			}
		},

		/**
		 * Update the custom settings when the shipping zone is changed.
		 * @since Updated 9.28.3
		 */
		update_zone_id: function() {
			orddd_inside_update_zone = true;
			tyche.orddd.maybe_init_datepicker_fields();

			tyche.orddd.fn( function( vendor_id, params ) {

				let changed_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id, 'yes' );

				if ( 'on' === params.orddd_enable_pickup_locations ) {
					tyche.orddd.sort_locations_by_distance( vendor_id, params );
				}

				if ( 'on' !== tyche.orddd.get_general_params().orddd_enable_shipping_based_delivery && '1' === tyche.orddd.get_general_params().update_order_review ) {
					tyche.orddd.orddd_update_delivery_session();
					return;
				}

				if ( '1' === tyche.orddd.get_general_params().update_order_review ) {
					tyche.orddd.update_general_params( 'update_order_review', false );
					tyche.orddd.orddd_update_delivery_session();
					return;
				}
				
				let pickup_location = '';
				if ( 'function' === typeof orddd_lpp_method_func ) {
					pickup_location = orddd_lpp_method_func( changed_method );
					if( pickup_location.indexOf( 'orddd_pickup_location' ) !== -1 ){
						jQuery( document.body ).trigger( 'update_zone_id' );
					}
				}
				if ( tyche.orddd.shipping_method[vendor_id] !== changed_method ) {
					
					tyche.orddd.shipping_method[vendor_id] = changed_method;					

					let zone_details = tyche.orddd.get_general_params().orddd_zones;

					/** Update checkout once when a shipping method is hidden. */
					if ('yes' == params.disable_shipping ) {
						jQuery('body').trigger('update_checkout');
					}

					if ( 'yes' === params.order_type_hide_shipping ) {
						tyche.orddd.orddd_update_delivery_session();
					}

					if ( params.orddd_is_cart && !tyche.orddd.cart_updated ) {
						tyche.orddd.orddd_update_delivery_session();
						tyche.orddd.cart_updated = false;
						return;
					}

                    for ( var zone of zone_details ) {
						let zone_array = zone.split( "-" );

						if ( changed_method.indexOf( 'betrs' ) !== -1 ) {
							tyche.orddd.orddd_update_delivery_session();
							tyche.orddd.shipping_method[vendor_id] = changed_method;
							return;
						}

						if ( ( zone_array[ 1 ] == changed_method && zone_array[ 0 ] != tyche.orddd.get_general_params().orddd_zone_id ) || '' === changed_method || ( '0' == zone_array[ 0 ] && '0' == tyche.orddd.get_general_params().orddd_zone_id && zone_array[ 0 ] == tyche.orddd.get_general_params().orddd_zone_id ) ) {

							let order_type = localStorage.getItem( 'orddd_order_type' );

							tyche.orddd.sync_shipping_with_order_type( order_type );
							
							tyche.orddd.update_general_params( 'orddd_zone_id', '' );
							tyche.orddd.update_general_params( 'orddd_shipping_id', '' );

							if ( '' !== changed_method ) {
								tyche.orddd.update_general_params( 'orddd_zone_id', zone_array[ 0 ] );
								tyche.orddd.update_general_params( 'orddd_shipping_id', zone_array[ 1 ] );
							}

							jQuery( '#orddd_zone_id' ).val( tyche.orddd.get_general_params().orddd_zone_id );

							tyche.orddd.fn( function( vendor_id, params ) {
								let field_name = params.orddd_field_name;

								jQuery( '#' + field_name ).datepicker( "option", "disabled", false );
								jQuery( "#orddd_time_slot_" + vendor_id ).removeAttr( "disabled", "disabled" );
							} );

							tyche.orddd.orddd_update_delivery_session();
							tyche.orddd.shipping_method[vendor_id] = changed_method;
						}
					}
				}

			})
		},

		/**
		 * Updates the Delivery date & time on My Account page.
		 * @since Updated 9.28.3
		 */
		update_date_from_account: function() {

			let ordd_is_delivery_date_mandatory = tyche.orddd.get_general_params().orddd_date_field_mandatory,
				ordd_is_delivery_time_mandatory = tyche.orddd.get_general_params().orddd_timeslot_field_mandatory,
				ordd_validation_message = '',
				orddd_data = [];

			tyche.orddd.fn( function( vendor_id, params ) {

				let field_name = params.orddd_field_name;

				let ordd_get_delivery_date = jQuery( '#' + field_name ).val(),
					ordd_get_delivery_time = jQuery( '#orddd_time_slot_' + vendor_id ).val(),
					ordd_date_label = params.orddd_field_label,
					ordd_time_label = params.orddd_timeslot_field_label;

				if ( "checked" === ordd_is_delivery_date_mandatory && "checked" === ordd_is_delivery_time_mandatory ) {
					if ( ordd_get_delivery_date.length == 0 ) {
						ordd_validation_message += ordd_date_label + " is a required field. ";
					}
					if ( "select" == ordd_get_delivery_time ) {
						ordd_validation_message += ordd_time_label + " is a required field. ";
					}
				} else if ( "checked" === ordd_is_delivery_date_mandatory ) {
					if ( 0 === ordd_get_delivery_date.length ) {
						ordd_validation_message += ordd_date_label + " is a required field. ";
					}
				} else if ( "checked" == ordd_is_delivery_time_mandatory ) {
					if ( "select" === ordd_get_delivery_time ) {
						ordd_validation_message += ordd_time_label + " is a required field. ";
					}
				}

				let account_params = tyche.orddd.get_account_params();
				
				if ( 0 !== ordd_validation_message.length ) {
						jQuery( "#display_update_message" ).css( "color", "red" );
						jQuery( "#display_update_message" ).html( ordd_validation_message );
						jQuery( "#display_update_message" ).fadeIn();

						if ( 0 === orddd_data.length ) {
							setTimeout( function() {
								jQuery( "#display_update_message" ).fadeOut();
							}, 2000 );
						}
					} else {
						orddd_data = {
						order_id: account_params.orddd_my_account_order_id,
						e_deliverydate_0: jQuery( '#' + field_name ).val(),
						h_deliverydate_0: jQuery( '#h_deliverydate_' + vendor_id ).val(),
						shipping_method: jQuery( '#shipping_method' ).val(),
						orddd_category_settings_to_load: params.orddd_category_settings_to_load,
						time_setting_enable_for_shipping_method: tyche.orddd.get_custom_settings_params( params ).time_setting_enable_for_shipping_method,
						orddd_time_settings_selected: params.orddd_time_settings_selected,
						orddd_time_slot_0: jQuery( '#orddd_time_slot_' + vendor_id ).val(),
						is_my_account: account_params.orddd_is_account_page,
					}

					jQuery( '#display_update_message' ).html( '<b>Saving...</b>' );

					jQuery.ajax( {
						type: 'POST',
						url: tyche.orddd.get_general_params().wc_ajax_url.toString().replace( '%%endpoint%%', 'orddd_update_delivery_date' ),
						data: orddd_data,
						success: function( response ) {
							jQuery( '#display_update_message' ).html( orddd__params[0].success_delivery_date_message );
							setTimeout( function() {
								location.reload();
							}, 500 );
						}
					} );
					
				}

			} );
		},

		/**
		 * Update delivery session & custom settings.
		 */
		update_session: function() {
			tyche.orddd.maybe_init_datepicker_fields();
			tyche.orddd.orddd_update_delivery_session();
		},

		/**
		 * ORDDD events.
		 * @since Updated 9.28.3
		 */
		orddd_events: function() {

		if( orddd_events_initiated ) return;

			tyche.orddd.fn( function( vendor_id, params ) {

				jQuery( 'form.checkout' ).on(
					'input validate change',
					'#orddd_time_slot_' + vendor_id,
					function( e ) {
						tyche.orddd.validate_time_slot( e, params )
					}
				);

				jQuery( document ).on(
					'change',
					'#orddd_time_slot_' + vendor_id,
					function() {
						tyche.orddd.select_time_slot( params )
					}
				);

				let shipping_index_for_vendor_id =  jQuery('#shipping_index_for_vendor_id_' + vendor_id ). val();
				if ( tyche.orddd.is_variable_undefined( shipping_index_for_vendor_id ) ) {
					shipping_index_for_vendor_id = 0;
				}
				let general_params = tyche.orddd.get_general_params();
				let field_placement_on_checkout = general_params.field_placement_on_checkout;


				jQuery( document ).on(
					'change',
					'input[name="shipping_method[' + shipping_index_for_vendor_id + ']"]',
					params,
					tyche.orddd.select_shipping_method
				);

				jQuery( document ).on(
					'click',
					'div.cfw-shipping-method-inner label',
					params,
					tyche.orddd.select_shipping_method_for_wc_checkout
				);
				
				jQuery( document ).on(
					'change',
					'select[name="shipping_method[' + shipping_index_for_vendor_id + ']"]',
					tyche.orddd.update_session
				);
				
				jQuery( document ).on(
					'change',
					'input[name="shipping_method_[' + shipping_index_for_vendor_id + ']"]',
					tyche.orddd.update_session
				);
					

				if ( 'yes' === params.is_dropdown_field ) {
					let delivery_date = jQuery( '#e_deliverydate_' + vendor_id ).find(":selected").text();

					// Show Delivery Times for date either auto-populated or set from session.
					if ( '' !== delivery_date ) {
						jQuery( '#e_deliverydate_' + vendor_id ).trigger( "change" );
					}
					jQuery( document ).on(
						'change',
						'#e_deliverydate_' + vendor_id,
						params,
						tyche.orddd.select_delivery_date
					);
					jQuery( '#e_deliverydate_' + vendor_id ).select2();
				 }

				 jQuery( document ).on(
					'change',
					'select[name="orddd_locations_' + vendor_id + '"]',
					params,
					tyche.orddd.select_pickup_location
				);

				jQuery( document ).on(
					'change',
					'input[name="orddd_order_type"]',
					params,
					tyche.orddd.select_order_type
				)
			} );



			jQuery( document ).on(
				"change",
				'#ship-to-different-address input',
				tyche.orddd.update_session
			);

			jQuery( document ).on(
				'change',
				'.address-field input.input-text, .update_totals_on_change input.input-text, .address-field select',
				tyche.orddd.maybe_disable_delivery_field
			);

			jQuery( document ).on(
				'ajaxComplete',
				tyche.orddd.update_cart_settings
			);

			jQuery( document ).on(
				'updated_cart_totals',
				tyche.orddd.update_zone_id
			);

			jQuery( document ).on(
				'updated_wc_div',
				tyche.orddd.update_zone_id
			);

			jQuery( document ).on(
				'updated_checkout',
				function() {
					tyche.orddd.update_zone_id();
					//tyche.orddd.maybe_init_datepicker_fields();

				}
			);

			jQuery( '#update_date' ).on(
				'click',
				tyche.orddd.update_date_from_account
			);

			// Update the delivery session when a product is added or removed on one page checkout.
			jQuery( 'body' ).on(
				'after_opc_add_remove_product',
				tyche.orddd.update_session
			);

			jQuery( '#edit_delivery_date' ).on( 'click', function() {
				jQuery( '#orddd_edit_div' ).toggle();
			} );

			jQuery( '#cancel_delivery_date' ).on( 'click', function() {
				jQuery( '#orddd_edit_div' ).fadeOut();
			} );

			orddd_events_initiated = true;
		},

		/**
		 * Re-intializes Datepicker Fields if not already initialized.
		 */
		maybe_init_datepicker_fields: function() {

			// Remove multiple instances of orddd_locations and delivery_information fields.


			// Display orddd_location field in case it's still hidden.
			tyche.orddd.init_orddd_locations();

			let do_initialize = false;

			tyche.orddd.fn( function( vendor_id, params ) {

				let field_name = params.orddd_field_name;
				
				// Only run when Datepicker fields have not been initialized.
				if ( jQuery( '#' + field_name ).length && !jQuery( '#' + field_name ).hasClass( 'hasDatepicker' ) && 'yes' !== params.is_dropdown_field ) {
					tyche.orddd.update_orddd_params( vendor_id, 'orddd_unique_custom_settings', '' )
					do_initialize = true;
				}
				
				let inside_shipping_fields = false,
				general_params = tyche.orddd.get_general_params(),
				field_placement_on_checkout = general_params.field_placement_on_checkout;
				if ( 'before_shipping_order_table' === field_placement_on_checkout || 'after_shipping_order_table' === field_placement_on_checkout ) {
					inside_shipping_fields = true;			
				}
				if ( 'yes' === params.is_dropdown_field &&  orddd_first_call && inside_shipping_fields ) {
					tyche.orddd.update_orddd_params( vendor_id, 'orddd_unique_custom_settings', '' )
					// do_initialize = true;
					// orddd_first_call = false;
				}
			} );

			if ( do_initialize ) {
				tyche.orddd.init_orddd_locations();
				tyche.orddd.init_datepicker_fields();
				tyche.orddd.orddd_events();
				tyche.orddd.init_shipping_locations();
			}
		},

		/**
		 * Saves the delivery information which are changed in the admin Orders page
		 *
		 * @function save_delivery_dates
		 * @since 3.2
		 * @since Updated 9.28.3
		 */
		save_delivery_dates: function( params, notify ) {

			let vendor_id = tyche.orddd.get_vendor_id( params ),
				hourValue = jQuery( ".ui_tpicker_time" ).html(),
				shipping_method = tyche.orddd.get_admin_shipping_method(),
				field_name = params.orddd_field_name,
				admin_params = tyche.orddd.get_admin_params();

			var inst = jQuery.datepicker._getInst( jQuery( '#' + field_name )[0] ),
			tp_inst = jQuery.datepicker._get( inst, 'timepicker' );
			if ( undefined !== tp_inst ) {
				hourValue = tp_inst.formattedTime;
			}
			let data = {
				order_id: admin_params.orddd_order_id,
				[ field_name ]: jQuery( '#' + field_name ).val(),
				[ 'h_deliverydate' + '_' + vendor_id ]: jQuery( "#h_deliverydate_" + vendor_id ).val(),
				[ 'orddd_time_slot' + '_' + vendor_id ] : jQuery( "#orddd_time_slot_" + vendor_id + " option:selected" ).val(),
				[ 'orddd_time_settings_selected' + '_' + vendor_id ]: hourValue,
				[ 'shipping_method' + '_' + vendor_id ] : shipping_method,
				orddd_post_type: admin_params.orddd_post_type,
				[ 'orddd_category_settings_to_load' + '_' + vendor_id ] : params.orddd_category_settings_to_load,
				[ 'orddd_shipping_class_settings_to_load'  + '_' + vendor_id ]: params.orddd_shipping_class_settings_to_load,
				[ 'orddd_unique_custom_settings' + '_' + vendor_id ] : jQuery( "#orddd_unique_custom_settings" + '_' + vendor_id  ).val(),
				[ 'orddd_notify_customer'  + '_' + vendor_id ] : notify,
				['orddd_charges' + '_' + vendor_id] : jQuery( '#del_charges' + '_' + vendor_id ).val(),
				['orddd_pickup_location' + '_' + vendor_id] : jQuery( '#orddd_pickup_location' + '_' + vendor_id ).val(),
				orddd_order_type: jQuery( 'input[name="orddd_order_type"]:checked').val(),
				vendor_id: vendor_id,
				action: "save_delivery_dates"
			};

			if ( tyche.orddd.is_variable_valid( params.orddd_admin_url ) ) {

				jQuery( "#orddd_update_notice" + '_' + vendor_id ).html( 'Updating delivery details...' );

				jQuery.post( params.orddd_admin_url + 'admin-ajax.php', data, function( response ) {
				response = jQuery.trim(response)
					let validations = response.split( "," );

					if ( 'yes' === validations[ 0 ] && 'yes' === validations[ 1 ] && 'yes' === validations[ 2 ] ) {
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).html( admin_params.orddd_update_notice );
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).attr( "color", "green" );
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).fadeIn();

						setTimeout( function() {
							jQuery( "#orddd_update_notice" + '_' + vendor_id  ).fadeOut();
						}, 3000 );
						if ( window.location.href.includes( "action=edit" ) ) { 
							setTimeout( function() {
								window.location.reload();
							}, 1000 );
						}

					} else if ( 'no' === validations[ 0 ] && ( 'checked' === tyche.orddd.get_general_params().orddd_date_field_mandatory || 'checked' == tyche.orddd.get_custom_settings_params( params ).date_mandatory_for_shipping_method ) ) {
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).html( admin_params.orddd_field_name_admin + " is mandatory." );
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).attr( "color", "red" );
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).fadeIn();

						setTimeout( function() {
							jQuery( "#orddd_update_notice" + '_' + vendor_id  ).fadeOut();
						}, 3000 );
						setTimeout( function() {
							window.location.reload();
						}, 1000 );

					} else if (
						'no' === validations[ 1 ] && (
							( 'on' === params.orddd_enable_time_slot && 'checked' === params.orddd_timeslot_field_mandatory ) ||
							( 'on' == tyche.orddd.get_custom_settings_params( params ).time_slot_enable_for_shipping_method &&
								"checked" == tyche.orddd.get_custom_settings_params( params ).time_slot_mandatory_for_shipping_method
							)
						)
					) {
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).html( admin_params.orddd_time_field_name_admin + " is mandatory." );
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).attr( "color", "red" );
						jQuery( "#orddd_update_notice" + '_' + vendor_id  ).fadeIn();

						setTimeout( function() {
							jQuery( "#orddd_update_notice" + '_' + vendor_id  ).fadeOut();
						}, 3000 );
						setTimeout( function() {
							window.location.reload();
						}, 1000 );
					}
				} );
			}
		},

		/**
		 * Admin related functions for Datepicker.
		 * @since 9.28.3
		 */
		datepicker_admin_functions: function() {

			if ( !tyche.orddd.is_admin_user() ) {
				return;
			}

			tyche.orddd.fn( function( vendor_id, params ) {

				let field_name = params.orddd_field_name;

				jQuery( '#' + field_name ).width( "150px" );
				jQuery( '#' + field_name ).attr( "readonly", true );

				jQuery( "#save_delivery_date_" + vendor_id ).click( function() {
					tyche.orddd.save_delivery_dates( params, 'no' );
				} );

				jQuery( "#save_delivery_date_and_notify_" + vendor_id ).click( function() {
					tyche.orddd.save_delivery_dates( params, 'yes' );
				} );

			} );
		},

		/**
		 * Flatsome theme fix.
		 * @since Updated 9.28.3
		 */
		flatsome_theme_fix: function() {

			tyche.orddd.fn( function( vendor_id, params ) {

				if ( jQuery( '#orddd_locations_' + vendor_id ).parent().hasClass( 'fl-wrap' ) ) {
					jQuery( '#orddd_locations_' + vendor_id ).parent().addClass( 'fl-is-active' );
				}
				if ( jQuery( '#e_deliverydate_' + vendor_id ).parent().hasClass( 'fl-wrap' ) ) {
					jQuery( '#e_deliverydate_' + vendor_id ).parent().addClass( 'fl-is-active' );
				}

				if ( jQuery( '#orddd_time_slot_' + vendor_id ).parent().hasClass( 'fl-wrap' ) ) {
					jQuery( '#orddd_time_slot_' + vendor_id ).parent().addClass( 'fl-is-active' );
				}
			} );
		},

		/**
		 * Gets the custom delivery settings for a vendor.
		 * @since 9.28.3
		 */
		get_custom_delivery_settings: function( vendor_id ) {
			let html_vars_obj = {},
				vendors = tyche.orddd.get_orddd_params();

			if ( 'string' === typeof vendors[ vendor_id ].orddd_hidden_vars_str && null !== vendors[ vendor_id ].orddd_hidden_vars_str && '' !== vendors[ vendor_id ].orddd_hidden_vars_str ) {
				html_vars_obj = jQuery.parseJSON( vendors[ vendor_id ].orddd_hidden_vars_str );
			}

			return html_vars_obj;
		},

		/**
		 * Get the custom settings to be applied on the cart or checkout page.
		 * @returns Object
		 * @since 9.27.0
		 * @since Updated 9.28.3
		 */
		orddd_get_applied_custom_settings: function( vendor_id ) {
			let shipping_class = tyche.orddd.get_general_params().orddd_shipping_class_settings_to_load,
				product_category = tyche.orddd.get_general_params().orddd_category_settings_to_load,
				products = tyche.orddd.get_general_params().orddd_product_settings_to_load,
				account_params = tyche.orddd.get_account_params();
			let default_priority = orddd__params[ vendor_id ].priority;
			let check_priority = parseInt( default_priority );
			let priority_enabled = orddd__params[ vendor_id ].priority_enabled;

			if ( tyche.orddd.is_user_on_account_page() ) {

				if ( tyche.orddd.is_variable_valid( account_params.orddd_shipping_class_settings_to_load ) ) {
					shipping_class = account_params.orddd_shipping_class_settings_to_load;
				}

				if ( tyche.orddd.is_variable_valid( account_params.orddd_category_settings_to_load ) ) {
					product_category = account_params.orddd_category_settings_to_load;
				}

				if ( tyche.orddd.is_variable_valid( account_params.orddd_product_settings_to_load ) ) {
					products = account_params.orddd_product_settings_to_load;
				}
			}

			let shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );
			let location = jQuery( "select[name=\"orddd_locations_" + vendor_id + "\"]" ).find( ":selected" ).val();

			if ( tyche.orddd.is_variable_undefined( location ) ) {
				location = jQuery( "#orddd_locations_" + vendor_id ).val();
			}

			if ( tyche.orddd.is_variable_undefined( location ) ) {
				location = '';
			}

			let html_vars_obj   = tyche.orddd.get_custom_delivery_settings( vendor_id );
			let custom_settings = {};

			if ( '' !== shipping_method || '' !== shipping_class || '' !== product_category || '' !== products ) {
				if ( priority_enabled ) {
					custom_settings = tyche.orddd.orddd_apply_priority_based_settings( html_vars_obj, vendor_id );
				} else {
					custom_settings = tyche.orddd.orddd_apply_default_priority_settings( html_vars_obj, vendor_id );
				}
			}
			
			return custom_settings;
		},

		/**
		 * 
		 * @param {*} html_vars_obj 
		 * @param {*} vendor_id 
		 */
		orddd_apply_priority_based_settings: function( html_vars_obj, vendor_id ) {
			let shipping_class = tyche.orddd.get_general_params().orddd_shipping_class_settings_to_load,
				product_category = tyche.orddd.get_general_params().orddd_category_settings_to_load,
				products = tyche.orddd.get_general_params().orddd_product_settings_to_load,
				user_role = tyche.orddd.get_general_params().orddd_user_role_settings_to_load,
				account_params = tyche.orddd.get_account_params();
			
			if ( tyche.orddd.is_user_on_account_page() ) {

				if ( tyche.orddd.is_variable_valid( account_params.orddd_shipping_class_settings_to_load ) ) {
					shipping_class = account_params.orddd_shipping_class_settings_to_load;
				}

				if ( tyche.orddd.is_variable_valid( account_params.orddd_category_settings_to_load ) ) {
					product_category = account_params.orddd_category_settings_to_load;
				}

				if ( tyche.orddd.is_variable_valid( account_params.orddd_product_settings_to_load ) ) {
					products = account_params.orddd_product_settings_to_load;
				}
			}

			let shipping_class_arr = shipping_class.split( "," ),
				product_category_arr = product_category.split( "," ),
				product_arr = products.split( ',' );

			let shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );
			let order_type      = jQuery( 'input[name="orddd_order_type"]:checked' ).val(); 

			let orddd_lpp_pickup_location = ( 'function' === typeof orddd_lpp_method_func ? orddd_lpp_method_func( shipping_method ) : '' );

			let location = jQuery( "select[name=\"orddd_locations_" + vendor_id + "\"]" ).find( ":selected" ).val();

			if ( tyche.orddd.is_variable_undefined( location ) ) {
				location = jQuery( "#orddd_locations_" + vendor_id ).val();
			}
			if ( orddd__params[vendor_id].is_block_checkout && orddd__params[vendor_id].is_local_pickup_enabled ) {
				location = shipping_method;
			}

			if ( tyche.orddd.is_variable_undefined( location ) ) {
				location = '';
			}

			let default_priority = '' !== orddd__params[ vendor_id ].priority ? parseInt( orddd__params[ vendor_id ].priority ) : 0;
			let custom_settings          = {};
			let settings_based_on        = '';
			let custom_settings_to_load  = '';
			let schedule_array           = [];
			let default_apply            = 0;
			let category_setting_present = 0;
			let product_setting_present  = 0;
			let custom_settings_priority = [];

			jQuery.each( html_vars_obj, function( key, value ) {
				method_found   = 0;
				priority       = '' !== value.priority ? parseInt( value.priority ) : 0;
				custom_settings_priority.push( priority );

				if ( tyche.orddd.is_variable_valid( value.user_role ) && value.user_role.length > 0 ) {
					user_role_arr  = value.user_role.split( ',' );

					if ( -1 !== jQuery.inArray( user_role, user_role_arr ) ) {
						custom_settings_to_load = value;
						settings_based_on = 'user_role';
						method_found = 1;
						schedule_array.push( {
							custom_settings_to_load,
							settings_based_on,
							load_common_settings: ''
						} );
					}

				}

				if ( tyche.orddd.is_variable_valid( value.order_type ) && value.order_type.length > 0 ) {
					let order_type_arr = value.order_type.split( "," );

					if ( -1 !== jQuery.inArray( order_type, order_type_arr ) ) {
						custom_settings_to_load = value;
						settings_based_on = 'order_type';
						method_found = 1;
						schedule_array.push( {
							custom_settings_to_load,
							settings_based_on,
							load_common_settings: ''
						} );
					}

				}

				if ( tyche.orddd.is_variable_valid( value.orddd_locations ) ) {
					let categories_for_pickup_locations = ( undefined !== value.categories_for_pickup_locations && false !== value.categories_for_pickup_locations ) ? value.categories_for_pickup_locations.split( ',' ) : '';
					let locations = value.orddd_locations.split( ',' );
	
					if ( -1 !== jQuery.inArray( location, locations ) ) {
						if ( ! value.categories_for_pickup_locations.length ) {
							custom_settings_to_load = value;
							settings_based_on = 'pickup_location';
							method_found = 1;
							schedule_array.push( {
								custom_settings_to_load,
								settings_based_on,
								load_common_settings: ''
							} );
						}
	
						if ( value.categories_for_pickup_locations.length > 0 ) {
							jQuery.each( product_category_arr, function( pkey, pvalue ) {
								if ( -1 !== jQuery.inArray( pvalue, categories_for_pickup_locations ) ) {
									custom_settings_to_load = value;
									settings_based_on = 'pickup_location_category';
									method_found = 1;
									schedule_array.push( {
										custom_settings_to_load,
										settings_based_on,
										load_common_settings: ''
									} );
								}
							} );
						}
					}
				}

				if ( tyche.orddd.is_variable_valid( value.shipping_methods ) && value.shipping_methods.length > 0 ) {
					let shipping_methods = value.shipping_methods.split( "," );

					if ( -1 !== jQuery.inArray( shipping_method, shipping_methods ) ) {
						custom_settings_to_load = value;
						settings_based_on = 'shipping_method';
						method_found = 1;
						schedule_array.push( {
							custom_settings_to_load,
							settings_based_on,
							load_common_settings: ''
						} );
					}

					jQuery.each( shipping_class_arr, function( skey, svalue ) {
						let shipping_methods = value.shipping_methods.split( "," );
	
						if ( -1 !== jQuery.inArray( svalue, shipping_methods ) ) {
							custom_settings_to_load = value;
							settings_based_on = 'shipping_class';
							load_common_settings = 'yes';
							method_found = 1;
							//setting_ids.push( custom_settings_to_load.unique_settings_key );
							enable_delivery_date = custom_settings_to_load.enable_delivery_date;
							schedule_array.push( {
								custom_settings_to_load,
								settings_based_on,
								load_common_settings: ''
							} );
							if ( '' === enable_delivery_date ) {
								//return false;
							}
	
						}
					} );
	
					if ( -1 !== shipping_method.indexOf( 'distance_rate' ) ) {
						for ( let i = 0; i < shipping_methods.length; i++ ) {
							if ( -1 !== shipping_methods[ i ].indexOf( 'distance_rate' ) ) {
								let distance_shipping = shipping_methods[ i ].split( ':' ),
									distance_values = distance_shipping[ 2 ].split( '-' ),
									distance_rate = null !== localStorage.getItem( 'orddd_distance' ) ? localStorage.getItem( 'orddd_distance' ) : '';

								if ( distance_rate >= parseFloat( distance_values[ 0 ] ) && distance_rate <= parseFloat( distance_values[ 1 ] ) ) {
									custom_settings_to_load = value;
									method_found = 1;
								} else if ( '' == distance_values[ 1 ] && distance_rate >= parseFloat( distance_values[ 0 ] ) ) {
									custom_settings_to_load = value;
									method_found = 1;
								}
							}
						}
					}

				}

				if ( tyche.orddd.is_variable_valid( value.products ) && value.products.length > 0  ) {

					jQuery.each( product_arr, function( pkey, pvalue ) {
						if ( false === value.products ) {
							value.products = '';
						}
						let shipping_methods_for_products = value.shipping_methods_for_products.split( "," ),
							products = value.products.split( "," );

						if ( -1 !== jQuery.inArray( pvalue, products ) && ( -1 !== jQuery.inArray( shipping_method, shipping_methods_for_products ) ) ) {
							custom_settings_to_load = value;
							settings_based_on = 'product_shipping';
							product_setting_present++;
							load_common_settings = 'yes';
							schedule_array.push( {
								custom_settings_to_load,
								settings_based_on,
								load_common_settings
							} );
						} else if ( -1 !== jQuery.inArray( pvalue, products ) && '' != value.shipping_methods_for_products.length ) {
							jQuery.each( shipping_class_arr, function( skey, svalue ) {
								if ( -1 !== jQuery.inArray( svalue, shipping_methods_for_products ) ) {
									custom_settings_to_load = value;
									settings_based_on = 'product_shipping';
									product_setting_present++;
									load_common_settings = 'yes';
									schedule_array.push( {
										custom_settings_to_load,
										settings_based_on,
										load_common_settings
									} );
								}
							} );
						} else if ( -1 !== jQuery.inArray( pvalue, products ) && '' == value.shipping_methods_for_products.length ) {
							custom_settings_to_load = value;
							settings_based_on = 'products';
							load_common_settings = 'yes';
							product_setting_present++;
							schedule_array.push( {
								custom_settings_to_load,
								settings_based_on,
								load_common_settings
							} );
						}
					} );
				}

				if ( tyche.orddd.is_variable_valid( value.product_categories ) && value.product_categories.length > 0  ){						
					jQuery.each( product_category_arr, function( pkey, pvalue ) {
						if ( false === value.product_categories ) {
							value.product_categories = '';
						}
						let shipping_methods_for_categories = value.shipping_methods_for_categories.split( "," ),
							product_categories = value.product_categories.split( "," );
						
						if ( -1 !== jQuery.inArray( pvalue, product_categories ) && ( -1 !== jQuery.inArray( shipping_method, shipping_methods_for_categories ) ) ) {
							custom_settings_to_load = value;
							settings_based_on = 'category_shipping';
							load_common_settings = '';
							category_setting_present++;
							schedule_array.push( {
								custom_settings_to_load,
								settings_based_on,
								load_common_settings
							} );
						} else if ( -1 !== jQuery.inArray( pvalue, product_categories ) && '' != value.shipping_methods_for_categories.length ) {
							jQuery.each( shipping_class_arr, function( skey, svalue ) {
								if ( -1 !== jQuery.inArray( svalue, shipping_methods_for_categories ) ) {
									custom_settings_to_load = value;
									settings_based_on = 'category_shipping';
									category_setting_present++;
									load_common_settings = '';
									schedule_array.push( {
										custom_settings_to_load,
										settings_based_on,
										load_common_settings
									} );
								}
							} );
						} else if ( -1 !== jQuery.inArray( pvalue, product_categories ) && '' == value.shipping_methods_for_categories.length ) {
							custom_settings_to_load = value;
							settings_based_on = 'categories';
							load_common_settings = '';
							category_setting_present++;
							enable_delivery_date = custom_settings_to_load.enable_delivery_date;
							schedule_array.push( {
								custom_settings_to_load,
								settings_based_on,
								load_common_settings
							} );
							if ( '' === enable_delivery_date ) {
								category_flag = false;
								//return category_flag;
							}
						}
					} );
				}	
				return true;
			} );

			jQuery.each( schedule_array, function( key, value ) {
				if ( ( 'categories' === value.settings_based_on || 'category_shipping' == value.settings_based_on ) &&  product_category_arr.length !== category_setting_present ) {
					default_apply++;
				}

				if ( ( 'products' === value.settings_based_on || 'product_shipping' == value.settings_based_on ) &&  product_arr.length !== product_setting_present ) {
					default_apply++;
				}
				
			});

			if ( 0 === default_apply && 1 === schedule_array.length ) {
				custom_settings = schedule_array[0];
			}
			
			if ( schedule_array.length > 0 ) {
				
				custom_settings = schedule_array.filter( function( obj ) {
					var obj_priority = '' !== obj.custom_settings_to_load.priority ? parseInt( obj.custom_settings_to_load.priority ) : 0;
					return obj_priority !== '';
				});

				if( ! jQuery.isEmptyObject( custom_settings ) ) {
					custom_settings = custom_settings.reduce( function( res, obj ) {
						var res_priority = '' !== res.custom_settings_to_load.priority ? parseInt( res.custom_settings_to_load.priority ) : 0;
						var obj_priority = '' !== obj.custom_settings_to_load.priority ? parseInt( obj.custom_settings_to_load.priority ) : 0;
						if ( 0 !== obj_priority && 0 !== res_priority && obj_priority < res_priority ) {
							return obj;
						} else if ( 0 !== obj_priority && 0 === res_priority && obj_priority > res_priority ) {
							return obj;
						} else if( 0 !== res_priority ) {
							return res;
						} 
					} );
					var min_priority = Math.max(...custom_settings_priority );
					if ( 0 === min_priority && default_priority > 0 && 1 != schedule_array.length ) {
						default_apply++;
					}
					if ( default_apply > 0 && default_priority > 0 ) {
						if ( ( min_priority > default_priority ) || 0 === min_priority ) {
							custom_settings = {};
						}
					}
				}
			}

			if( ! jQuery.isEmptyObject( custom_settings ) ) {
				custom_settings.load_common_settings = '';
				custom_settings.setting_ids = [];
			}
			
			return custom_settings;
		},

		orddd_apply_default_priority_settings: function( html_vars_obj, vendor_id ) {
			let shipping_class = tyche.orddd.get_general_params().orddd_shipping_class_settings_to_load,
				product_category = tyche.orddd.get_general_params().orddd_category_settings_to_load,
				products = tyche.orddd.get_general_params().orddd_product_settings_to_load,
				user_role = tyche.orddd.get_general_params().orddd_user_role_settings_to_load,
				account_params = tyche.orddd.get_account_params();
			
			if ( tyche.orddd.is_user_on_account_page() ) {

				if ( tyche.orddd.is_variable_valid( account_params.orddd_shipping_class_settings_to_load ) ) {
					shipping_class = account_params.orddd_shipping_class_settings_to_load;
				}

				if ( tyche.orddd.is_variable_valid( account_params.orddd_category_settings_to_load ) ) {
					product_category = account_params.orddd_category_settings_to_load;
				}

				if ( tyche.orddd.is_variable_valid( account_params.orddd_product_settings_to_load ) ) {
					products = account_params.orddd_product_settings_to_load;
				}
			}

			let shipping_class_arr = shipping_class.split( "," ),
				product_category_arr = product_category.split( "," ),
				product_arr = products.split( ',' );

			let shipping_method           = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );
			let order_type                = jQuery( 'input[name="orddd_order_type"]:checked' ).val(); 
			let orddd_lpp_pickup_location = ( 'function' === typeof orddd_lpp_method_func ? orddd_lpp_method_func( shipping_method ) : '' );
			let location                  = jQuery( "select[name=\"orddd_locations_" + vendor_id + "\"]" ).find( ":selected" ).val();

			if ( tyche.orddd.is_variable_undefined( location ) ) {
				location = jQuery( "#orddd_locations_" + vendor_id ).val();
			}

			if ( orddd__params[vendor_id].is_block_checkout && orddd__params[vendor_id].is_local_pickup_enabled ) {
				location = shipping_method;
			}

			if ( orddd__params[vendor_id].is_block_checkout && orddd__params[vendor_id].is_local_pickup_enabled ) {
				order_type = jQuery(".wc-block-checkout__shipping-method-option--selected .wc-block-checkout__shipping-method-option-title").text().toLowerCase();
				if ( 'ship' === order_type ) {
					order_type = 'delivery';
				}
			}

			if ( tyche.orddd.is_variable_undefined( location ) ) {
				location = '';
			}
			
			let load_common_settings = 'no',
			    custom_settings_to_load = {},
				settings_based_on = '',
				method_found = 0,
				custom_settings = {},
				setting_ids = [],
				enable_delivery_date = '';

			let apply_default = orddd__params[ vendor_id ].default_schedule_priority;
			jQuery.each( html_vars_obj, function( key, value ) {
				method_found   = 0;

				if ( '' !== user_role && tyche.orddd.is_variable_valid( value.user_role ) ) {
					let user_role_settings = value.user_role.split( ',' );
					if ( -1 !== jQuery.inArray( user_role, user_role_settings ) ) {
						custom_settings_to_load = value;
						settings_based_on = 'user_role';
						method_found = 1;
						return false;
					}
				}

				if ( '' !== order_type && tyche.orddd.is_variable_valid( value.order_type ) ) {
					let order_type_settings = value.order_type.split( ',' );
					if ( -1 !== jQuery.inArray( order_type, order_type_settings ) ) {
						custom_settings_to_load = value;
						settings_based_on = 'order_type';
						method_found = 1;
						return false;
					}
				}

				if ( 0 === method_found && '' !== orddd_lpp_pickup_location && tyche.orddd.is_variable_valid( value.orddd_pickup_locations ) ) {
					let locations = value.orddd_pickup_locations.split( "," );

					if ( -1 !== jQuery.inArray( orddd_lpp_pickup_location, locations ) ) {
						custom_settings_to_load = value;
						settings_based_on = 'lpp_pickup_location';
						method_found = 1;
						return false;
					}
				}

				if ( 0 === method_found && tyche.orddd.is_variable_valid( value.orddd_locations ) ) {
					let categories_for_pickup_locations = ( undefined !== value.categories_for_pickup_locations && false !== value.categories_for_pickup_locations ) ? value.categories_for_pickup_locations.split( ',' ) : '';
					let locations = value.orddd_locations.split( ',' );

						if ( -1 !== jQuery.inArray( location, locations ) ) {

							if ( ! value.categories_for_pickup_locations.length ) {
								custom_settings_to_load = value;
								settings_based_on = 'pickup_location';
								method_found = 1; 
							}
							

							if ( value.categories_for_pickup_locations.length > 0 ) {
								jQuery.each( product_category_arr, function( pkey, pvalue ) {
									if ( -1 !== jQuery.inArray( pvalue, categories_for_pickup_locations ) ) {
										custom_settings_to_load = value;
										settings_based_on = 'pickup_location_category';
										method_found = 1;
										load_common_settings = 'yes';
										setting_ids.push( custom_settings_to_load.unique_settings_key );
										return false;
									}
								} );
							}

							if ( ! value.categories_for_pickup_locations.length ) {
								return false;
							}
						}
					}
          
					if ( 0 === method_found && tyche.orddd.is_variable_valid( value.shipping_methods ) && value.shipping_methods.length > 0 ) {
						let shipping_methods = value.shipping_methods.split( "," );

					if ( -1 !== jQuery.inArray( shipping_method, shipping_methods ) ) {
						custom_settings_to_load = value;
						settings_based_on = 'shipping_method';
						method_found = 1;
						return false;
					}

					if ( -1 !== shipping_method.indexOf( 'distance_rate' ) ) {
						for ( let i = 0; i < shipping_methods.length; i++ ) {
							if ( -1 !== shipping_methods[ i ].indexOf( 'distance_rate' ) ) {
								let distance_shipping = shipping_methods[ i ].split( ':' ),
									distance_values = distance_shipping[ 2 ].split( '-' ),
									distance_rate = null !== localStorage.getItem( 'orddd_distance' ) ? localStorage.getItem( 'orddd_distance' ) : '';

								if ( distance_rate >= parseFloat( distance_values[ 0 ] ) && distance_rate <= parseFloat( distance_values[ 1 ] ) ) {
									custom_settings_to_load = value;
									method_found = 1;
									return false;
								} else if ( '' == distance_values[ 1 ] && distance_rate >= parseFloat( distance_values[ 0 ] ) ) {
									custom_settings_to_load = value;
									method_found = 1;
									return false;
								}
							}
						}
					}
				}

				if ( 0 === method_found && tyche.orddd.is_variable_valid( value.products ) && value.products.length > 0 ) {
					jQuery.each( product_arr, function( pkey, pvalue ) {
						let shipping_methods_for_products = value.shipping_methods_for_products.split( "," ),
							selected_products = value.products.split( "," );

						if ( -1 !== jQuery.inArray( pvalue, selected_products ) && ( -1 !== jQuery.inArray( shipping_method, shipping_methods_for_products ) ) ) {
							custom_settings_to_load = value;
							settings_based_on = 'product_shipping';
							method_found = 1;
							load_common_settings = 'yes';
							setting_ids.push( custom_settings_to_load.unique_settings_key );
							return false;
						} else if ( -1 !== jQuery.inArray( pvalue, selected_products ) && '' !== value.shipping_methods_for_products.length ) {
							jQuery.each( shipping_class_arr, function( skey, svalue ) {
								if ( -1 !== jQuery.inArray( svalue, shipping_methods_for_products ) ) {
									custom_settings_to_load = value;
									settings_based_on = 'product_shipping';
									method_found = 1;
									load_common_settings = 'yes';
									setting_ids.push( custom_settings_to_load.unique_settings_key );
									return false;
								}
							} );
						} else if ( -1 !== jQuery.inArray( pvalue, selected_products ) && '' === value.shipping_methods_for_products.length ) {
							custom_settings_to_load = value;
							settings_based_on = 'products';
							load_common_settings = 'yes';
							method_found = 1;
							setting_ids.push( custom_settings_to_load.unique_settings_key );
							enable_delivery_date = custom_settings_to_load.enable_delivery_date;

							if ( '' === enable_delivery_date ) {
								category_flag = false;
								return category_flag;
							}

							return false;
						}
					} );
				}

				if ( 0 === method_found && tyche.orddd.is_variable_valid( value.product_categories ) && value.product_categories.length > 0  ) {

					jQuery.each( product_category_arr, function( pkey, pvalue ) {
						if ( false === value.product_categories ) {
							value.product_categories = '';
						}
						let shipping_methods_for_categories = value.shipping_methods_for_categories.split( "," ),
							product_categories = value.product_categories.split( "," );

						if ( -1 !== jQuery.inArray( pvalue, product_categories ) && ( -1 !== jQuery.inArray( shipping_method, shipping_methods_for_categories ) ) ) {
							custom_settings_to_load = value;
							settings_based_on = 'category_shipping';
							method_found = 1;
							load_common_settings = 'yes';
							setting_ids.push( custom_settings_to_load.unique_settings_key );
							return false;
						} else if ( -1 !== jQuery.inArray( pvalue, product_categories ) && '' != value.shipping_methods_for_categories.length ) {
							jQuery.each( shipping_class_arr, function( skey, svalue ) {
								if ( -1 !== jQuery.inArray( svalue, shipping_methods_for_categories ) ) {
									custom_settings_to_load = value;
									settings_based_on = 'category_shipping';
									method_found = 1;
									load_common_settings = 'yes';
									setting_ids.push( custom_settings_to_load.unique_settings_key );
									return false;
								}
							} );
						} else if ( -1 !== jQuery.inArray( pvalue, product_categories ) && '' == value.shipping_methods_for_categories.length ) {
							custom_settings_to_load = value;
							settings_based_on = 'categories';
							load_common_settings = 'yes';
							method_found = 1;
							setting_ids.push( custom_settings_to_load.unique_settings_key );
							enable_delivery_date = custom_settings_to_load.enable_delivery_date;

							if ( '' === enable_delivery_date ) {
								category_flag = false;
								return category_flag;
							}

							return false;
						}
					} );
				}

				if ( 0 === method_found && tyche.orddd.is_variable_valid( shipping_class ) && tyche.orddd.is_variable_valid( value.shipping_methods ) && value.shipping_methods.length > 0 ) {
					jQuery.each( shipping_class_arr, function( skey, svalue ) {
						let shipping_methods = value.shipping_methods.split( "," );

						if ( -1 !== jQuery.inArray( svalue, shipping_methods ) ) {
							custom_settings_to_load = value;
							settings_based_on = 'shipping_class';
							load_common_settings = 'yes';
							method_found = 1;
							setting_ids.push( custom_settings_to_load.unique_settings_key );
							enable_delivery_date = custom_settings_to_load.enable_delivery_date;

							if ( '' === enable_delivery_date ) {
								return false;
							}

							return false;
						}
					} );
				}

				return true;
			} );

			let common_ids = [];
			if ( setting_ids.length > 0 ) {
				jQuery.each( setting_ids, function( key, value ) {
					let id_arr = value.split( '_' );
					let id = id_arr[ 2 ];
					common_ids.push( id );
				} );
			}

			if ( 'yes' === load_common_settings && 'on' == apply_default && setting_ids.length >= 1 ) {
				tyche.orddd.update_orddd_params( vendor_id, 'orddd_categories_settings_common', '' );
				return {};
			}

			custom_settings.settings_based_on = settings_based_on;
			custom_settings.custom_settings_to_load = custom_settings_to_load;
			custom_settings.load_common_settings = load_common_settings;
			custom_settings.setting_ids = common_ids;
			return custom_settings;
		},

		/**
		 * This function updates all the necessary variables whenever a shipping method is changed or when
		 * customer clicks on "Ship to a different address" or when an item is deleted from the Cart page.
		 *
		 * @function orddd_update_delivery_session
		 * @since 9.6
		 * @since Updated 9.28.3
		 */
		orddd_update_delivery_session: function( called_from ) {

			//As IE does not support default parameters, check if it is undefined and set it blank.
			if ( tyche.orddd.is_variable_undefined( called_from ) ) {
				called_from = '';
			}

			tyche.orddd.init_orddd_locations();

			tyche.orddd.fn( function( vendor_id, params ) {

				let shipping_method = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );
				let pickup_location = jQuery( '#orddd_locations_' + vendor_id ).val();
				let custom_settings = tyche.orddd.orddd_get_applied_custom_settings( vendor_id ),
					update_settings = '';

				if ( 'on' == params.orddd_enable_shipping_based_delivery ) {

					if ( undefined !== jQuery.blockUI ) {
						jQuery( '#e_deliverydate_' + vendor_id + '_field' ).block( {
							message: null,
							overlayCSS: {
								background: '#fff',
								opacity: 0.6
							}
						} );	
					}
					
					if ( 'categories' === custom_settings.settings_based_on || 'category_shipping' === custom_settings.settings_based_on || 'pickup_location_category' === custom_settings.settings_based_on || 'product_shipping' === custom_settings.settings_based_on || 'products' === custom_settings.settings_based_on ) {

						let data = {
							shipping_method: shipping_method,
							pickup_location: pickup_location,
							settings_based_on: custom_settings.settings_based_on,
							setting_ids: custom_settings.setting_ids,
							called_from: called_from,
							vendor_id: vendor_id,
						};

						jQuery.ajax( {
							type: 'POST',
							url: params.wc_ajax_url.toString().replace( '%%endpoint%%', 'orddd_update_delivery_session' ),
							data: data,
							async: false,
							success: function( response ) {

								// For weglot plugin
								let response_text = jQuery( jQuery.parseHTML( response ) ).filter( "#get_common_delivery_days_str" );

								if ( response_text.length ) {
									response = response_text.html();
								}

								if ( '' !== response.replace( /\s/g, '' ) ) {
									let response_arr = response.split( "%%" );
									tyche.orddd.update_orddd_params( vendor_id, 'orddd_common_delivery_days_for_product_category', response_arr[ 0 ] );
									tyche.orddd.update_orddd_params( vendor_id, 'orddd_common_delivery_dates_for_product_category', response_arr[ 1 ] );
									tyche.orddd.update_orddd_params( vendor_id, 'orddd_common_holidays_for_product_category', response_arr[ 2 ] );
									tyche.orddd.update_orddd_params( vendor_id, 'orddd_common_locked_days', response_arr[ 3 ] );
									tyche.orddd.update_orddd_params( vendor_id, 'orddd_is_days_common', response_arr[ 4 ] );
									tyche.orddd.update_orddd_params( vendor_id, 'orddd_categories_settings_common', response_arr[ 5 ] );
									tyche.orddd.update_orddd_params( vendor_id, 'orddd_category_settings_to_load', response_arr[ 6 ] );
									tyche.orddd.update_orddd_params( vendor_id, 'orddd_shipping_class_settings_to_load', response_arr[ 7 ] );

									if ( tyche.orddd.is_variable_valid( response_arr[ 8 ] ) ) {
										let availability = response_arr[ 8 ].split( '&' );
										tyche.orddd.update_orddd_params( vendor_id, 'orddd_partially_booked_dates', availability[ 0 ] );
										tyche.orddd.update_orddd_params( vendor_id, 'orddd_available_deliveries', availability[ 1 ] );
									}

									if ( tyche.orddd.is_variable_valid( response_arr[ 9 ] ) ) {
										let highest_next_day = JSON.parse( response_arr[ 9 ] );
										tyche.orddd.update_orddd_params( vendor_id, 'orddd_highest_cutoff', highest_next_day );
									}

									if ( tyche.orddd.is_variable_valid( response_arr[ 10 ] ) ) {
										let highest_mdt = JSON.parse( response_arr[ 10 ] );
										tyche.orddd.update_orddd_params( vendor_id, 'orddd_highest_mdt', highest_mdt );
									}

									//Update the orddd_hidden_vars_str only when the cart item is deleted or added using undo option.
									//The 9th element will be returned only for the above action.
									if ( tyche.orddd.is_variable_valid( response_arr[ 11 ] ) ) {
										//tyche.orddd.update_orddd_params( vendor_id, 'orddd_hidden_vars_str', response_arr[ 10 ] );
									}

									if ( 'on' === params.is_timeslot_list_view ) {
										params = tyche.orddd.refresh_orddd_params( params );
										tyche.orddd.orddd_load_time_slots_list( params );
									}
								}

								update_settings = tyche.orddd.load_delivery_date( params );
							}
						} ).done(function() {
							jQuery( document ).trigger( 'orddd_update_settings' );
						});
					} else {
						update_settings = tyche.orddd.load_delivery_date( params );
						if ( 'yes' === update_settings ) {
							jQuery( document ).trigger( 'orddd_update_settings' );
						}
					}
				} else {

					// Load delivery dates when update_order_review is set or when no custom/shipping settings have been set.
					if ( '1' === params.update_order_review || '' === params.update_order_review ) {
						tyche.orddd.update_orddd_params( vendor_id, 'update_order_review', false );
						tyche.orddd.load_delivery_date( params );
					}
				}

				if (
					( 'on' === params.orddd_enable_shipping_based_delivery &&
						'yes' == update_settings &&
						'on' === params.orddd_enable_autofill_of_delivery_date ) ||
					( 'on' !== params.orddd_enable_shipping_based_delivery &&
						'on' === params.orddd_enable_autofill_of_delivery_date )
				) {
					tyche.orddd.orddd_autofil_date_time( params );
				} else {
					'yes' === params.is_dropdown_field ? tyche.orddd.orddd_set_date_from_session( params, true ) : tyche.orddd.orddd_set_date_from_session( params );
				}

				if ( undefined !== jQuery.blockUI ) {
					jQuery( '#e_deliverydate_' + vendor_id + '_field' ).unblock();
				}
			} );
		},

		/**
		 * Checks if current user is an Admin.
		 * @since 9.28.3
		 */
		is_admin_user: function() {
			is_admin  = tyche.orddd.get_general_params().orddd_is_admin
			is_vendor = tyche.orddd.get_general_params().orddd_is_vendor;
			return true === ( is_admin || is_vendor );
		},
		/**
		 * Checks if current user is an the Account Page.
		 * @since 9.28.3
		 */
		is_user_on_account_page: function() {
			return true === tyche.orddd.get_general_params().orddd_is_account_page;
		},

		/**
		 * Gets th Vendor ID from the Vendor params.
		 * @since 9.28.3
		 */
		get_vendor_id: function( params ) {
			return params.vendor_id;
		},
		/**
		 * Show times on change when dates are displayed in dropdown.
		 * @since 9.28.3
		 */
		select_delivery_date: function( e ) {
			let inst = {};
			params = e.data;
			vendor_id = tyche.orddd.get_vendor_id( params );
			var e_deliverydate = jQuery( '#e_deliverydate_' + vendor_id ).val();
			var is_initialized = jQuery( this ).data( 'not-initialized', true );
			if ( ! is_initialized && localStorage.getItem( "h_deliverydate_session_" + vendor_id ) === e_deliverydate ){
				return;
			 }
			 jQuery( this ).data( 'not-initialized', false );
			 inst.id = jQuery( this ).attr( 'id' );

            jQuery( this ).find('option[value="'+ e_deliverydate + '"]').prop( 'selected', true );

			jQuery( "#h_deliverydate_" + vendor_id ).val( e_deliverydate );
            localStorage.setItem( "h_deliverydate_session_" + vendor_id, jQuery( "#h_deliverydate_" + vendor_id ).val() );
			tyche.orddd.show_times_custom( params, e_deliverydate, inst );
		}
	} );

	jQuery( document ).ready( function() {

		if ( undefined !== jQuery.blockUI ) {
			jQuery.blockUI.defaults.overlayCSS.cursor = 'default';
		}
		tyche.orddd.shipping_method = [];
		tyche.orddd.fn( function( vendor_id, params ) {
			tyche.orddd.shipping_method[vendor_id] = tyche.orddd.orddd_get_selected_shipping_method( vendor_id );
			tyche.orddd.cart_updated = false;
		})

		tyche.orddd.init();

        if ( !tyche.orddd.is_variable_undefined( orddd__params ) && 'object' === typeof orddd__params ) {
            if ( true == orddd__params[0]['orddd_is_inline'] && true == orddd__params[0]['orddd_is_onload'] ) {
				setTimeout( function() {
					jQuery( '#e_deliverydate_' + orddd__params[0]['vendor_id'] ).click( function() {
						jQuery( '#orddd_datepicker_' + orddd__params[0]['vendor_id'] ).fadeIn();
					});
				}, 1000 );
            }
        }

        jQuery( document ).on( 'click', ".shipping-calculator-button", function() {
            jQuery(this).next().append('<input type="hidden" name="hidden_ca_deliverydate" id="hidden_ca_deliverydate" value="' + jQuery( '#h_deliverydate_' + orddd__params[0]['vendor_id'] ).val() + '"></input>');
        });
	} );

	tyche.orddd.extend_jquery_fn( 'empty' );
	tyche.orddd.extend_jquery_fn( 'hide' );
	tyche.orddd.extend_jquery_fn( 'show' );
	tyche.orddd.extend_jquery_fn( 'append' );

}() );


jQuery.ajaxPrefilter( function(options, originalOptions, jqXHR) {

	const query = options.url.substring(options.url.indexOf('?') + 1);
	var urlParams = new URLSearchParams(query);
	const wcAjax = urlParams.get('wc-ajax');


	if (orddd__params[0].orddd_is_cart ==1 && ( ( 'update_shipping_method' == wcAjax && 'on' == orddd__params[0].orddd_enable_autofill_of_delivery_date ) ) || orddd_inside_update_zone ) {
		$form = jQuery( '.woocommerce-cart-form' );
		$form.removeClass( 'processing' ).unblock();
		jQuery( 'div.cart_totals' ).removeClass( 'processing' ).unblock();
		orddd_inside_update_zone = false;
	}

	var data = new URLSearchParams(options.data);

	if ( 'checkout' == wcAjax || 'update_order_review' == wcAjax ) {
		
		tyche.orddd.fn( function( vendor_id, params ) {
			
			suffix = '_' + vendor_id;
			
			if ( ! jQuery( '#e_deliverydate' + suffix ).length ) {
				return;
			}
			
			timeslot = data.get('orddd_time_slot' + suffix );
			e_deliverydate = data.get('e_deliverydate' + suffix );
			h_deliverydate = data.get('h_deliverydate' + suffix );
			
			if ( options.data.indexOf( 'e_deliverydate' + suffix ) == -1 && jQuery('#e_deliverydate' + suffix).length > 0 && '' !== jQuery('#e_deliverydate' + suffix).val() || e_deliverydate !== jQuery( '#e_deliverydate' + suffix ).val() ) {
				options.data += '&e_deliverydate' +  suffix + '=' + jQuery('#e_deliverydate' + suffix).val();
			}
			if ( options.data.indexOf( 'h_deliverydate' + suffix ) == -1 && jQuery('#h_deliverydate' + suffix ).length > 0 && '' !== jQuery('#h_deliverydate' + suffix  ).val()|| h_deliverydate !== jQuery( '#h_deliverydate' + suffix ).val()  ){
				options.data += '&h_deliverydate' +  suffix + '=' + jQuery( '#h_deliverydate'  + suffix ).val();
			}
			if ( jQuery('#orddd_time_slot' + suffix ).length > 0 &&  ( ( options.data.indexOf( 'orddd_time_slot' + suffix ) == -1 && '' !== jQuery('#orddd_time_slot' + suffix ).val() ) || timeslot !== jQuery('#orddd_time_slot'  + suffix ).val() ) ) {
				options.data += '&orddd_time_slot' +  suffix + '=' + jQuery('#orddd_time_slot' + suffix ).val();
			}
			
			let shipping_index_for_vendor_id =  jQuery('#shipping_index_for_vendor_id_' + vendor_id ). val();
			if ( typeof( shipping_index_for_vendor_id ) === 'undefined' ) {
				shipping_index_for_vendor_id = 0;
			}
			
			let shipping_method = jQuery('input[name="shipping_method[' + shipping_index_for_vendor_id + ']"]:checked').val();
			if ( 'undefined' === typeof( shipping_method ) && 1 === jQuery('input[name="shipping_method[' + shipping_index_for_vendor_id + ']"]').length ) {
				shipping_method = jQuery('input[name="shipping_method[' + shipping_index_for_vendor_id + ']"]').val();
			}

			if( options.data.indexOf( encodeURI( 'shipping_method[' + shipping_index_for_vendor_id + ']' ) ) == -1 && jQuery('input[name="shipping_method[' + shipping_index_for_vendor_id + ']"]').length > 0 && '' !== jQuery('input[name="shipping_method[' + shipping_index_for_vendor_id + ']"]').val() ){
				options.data += '&' + encodeURI( 'shipping_method[' + shipping_index_for_vendor_id + '] =' + shipping_method );
			}
		})
	}

})

/** Compatibility with WooCommerce Stripe plugin */

jQuery( document ).ajaxSend(function( event, jqxhr, settings ) {
	// Check if this is the "wc_stripe_create_order" AJAX call
	if ( settings.url.indexOf('wc_stripe_create_order') !== -1 ) {
	  // Fetch the delivery date values from the input field
	  var e_delivery_date_value = jQuery('input[name="e_deliverydate_0"]').val();
	  var h_delivery_date_value = jQuery('input[name="h_deliverydate_0"]').val();
	  var orddd_time_slot       = jQuery( '#orddd_time_slot_0' ).val();

		// Add the additional data to the existing data
		if ( typeof e_delivery_date_value !== 'undefined' && typeof h_delivery_date_value !== 'undefined' ) {
			settings.data += '&e_deliverydate_0=' + encodeURIComponent( e_delivery_date_value ) +
							'&h_deliverydate_0=' + encodeURIComponent( h_delivery_date_value ) ;
			if ( typeof orddd_time_slot !== 'undefined' ) {
				settings.data += '&orddd_time_slot_0=' + encodeURIComponent( orddd_time_slot );
			}
		}
	}
});